"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";

type AttributeInput = {
  attributeId: string;
  valueId: string | null;
  value: string;
};

type FournitureData = {
  listId: number;
  label: string;
  details: string;
  quantity: number;
  isOptional: boolean;
  subjectId: number | null;
  productId: number | null;
  categoryId?: string | null;
  attributes?: AttributeInput[];
};

type ModificationData = {
  label: string;
  details: string;
  quantity: number;
  isOptional: boolean;
  subjectId: number | null;
  productId: number | null;
  categoryId?: string | null;
  attributes?: AttributeInput[];
};

type NormalizedAttribute = {
  attributeId: string;
  attributeName: string;
  valueId: string | null;
  valueNumber: number | null;
  valueLabel: string;
};

async function verifierProduit(productId: number | null) {
  if (productId === null) {
    return true;
  }

  if (!Number.isInteger(productId) || productId <= 0) {
    return false;
  }

  const produit = await prisma.product.findFirst({
    where: {
      id: productId,
      isActive: true,
      category: {
        is: {
          isActive: true,
        },
      },
    },
    select: {
      id: true,
    },
  });

  return produit !== null;
}

/**
 * Vérifie la catégorie, les attributs et leurs valeurs.
 * Retourne les données normalisées à enregistrer.
 */
async function verifierAttributsFourniture(
  categoryId: string | null,
  attributes: AttributeInput[],
  niveau: "MATERNAL" | "PRIMARY" | "SECONDARY" | null,
): Promise<
  | {
      success: true;
      categoryName: string | null;
      attributes: NormalizedAttribute[];
    }
  | {
      success: false;
      message: string;
    }
> {
  if (!categoryId) {
    if (attributes.length > 0) {
      return {
        success: false,
        message:
          "Une catégorie est nécessaire pour renseigner les caractéristiques.",
      };
    }

    return {
      success: true,
      categoryName: null,
      attributes: [],
    };
  }

  if (!niveau) {
    return {
      success: false,
      message: "Le niveau de la classe n'est pas défini.",
    };
  }

  const categorie = await prisma.supplyCategory.findFirst({
    where: {
      id: categoryId,
      isActive: true,
      levels: {
        some: {
          level: niveau,
        },
      },
    },
    include: {
      attributes: {
        where: {
          isActive: true,
          levels: {
            some: {
              level: niveau,
            },
          },
        },
        include: {
          values: {
            where: {
              isActive: true,
            },
          },
        },
      },
    },
  });

  if (!categorie) {
    return {
      success: false,
      message: "La catégorie sélectionnée est invalide ou indisponible.",
    };
  }

  if (!Array.isArray(attributes)) {
    return {
      success: false,
      message: "Les caractéristiques fournies sont invalides.",
    };
  }

  const attributsUniques = new Set<string>();
  const normalized: NormalizedAttribute[] = [];

  for (const input of attributes) {
    if (
      !input ||
      typeof input.attributeId !== "string" ||
      typeof input.value !== "string" ||
      (input.valueId !== null && typeof input.valueId !== "string")
    ) {
      return {
        success: false,
        message: "Une caractéristique contient des informations invalides.",
      };
    }

    if (attributsUniques.has(input.attributeId)) {
      return {
        success: false,
        message: "Une caractéristique a été renseignée plusieurs fois.",
      };
    }

    attributsUniques.add(input.attributeId);

    const attribute = categorie.attributes.find(
      (item) => item.id === input.attributeId,
    );

    if (!attribute) {
      return {
        success: false,
        message:
          "Une caractéristique ne correspond pas à la catégorie sélectionnée.",
      };
    }

    const value = input.value.trim();

    if (!value) {
      return {
        success: false,
        message: `La valeur de « ${attribute.name} » est invalide.`,
      };
    }

    if (attribute.type === "SELECT") {
      if (input.valueId) {
        const selectedValue = attribute.values.find(
          (item) => item.id === input.valueId,
        );

        if (!selectedValue) {
          return {
            success: false,
            message: `La valeur sélectionnée pour « ${attribute.name} » est invalide.`,
          };
        }

        normalized.push({
          attributeId: attribute.id,
          attributeName: attribute.name,
          valueId: selectedValue.id,
          valueNumber: null,
          valueLabel: selectedValue.value,
        });
      } else {
        if (!attribute.allowCustomValue) {
          return {
            success: false,
            message: `Une valeur prédéfinie est obligatoire pour « ${attribute.name} ».`,
          };
        }

        normalized.push({
          attributeId: attribute.id,
          attributeName: attribute.name,
          valueId: null,
          valueNumber: null,
          valueLabel: value,
        });
      }
    } else if (attribute.type === "NUMBER") {
      const numberValue = Number(value);

      if (!Number.isFinite(numberValue) || numberValue < 0) {
        return {
          success: false,
          message: `La valeur de « ${attribute.name} » doit être un nombre positif ou nul.`,
        };
      }

      normalized.push({
        attributeId: attribute.id,
        attributeName: attribute.name,
        valueId: null,
        valueNumber: numberValue,
        valueLabel: value,
      });
    } else {
      normalized.push({
        attributeId: attribute.id,
        attributeName: attribute.name,
        valueId: null,
        valueNumber: null,
        valueLabel: value,
      });
    }
  }

  // Vérification des caractéristiques obligatoires
  for (const attribute of categorie.attributes) {
    if (attribute.isRequired && !attributsUniques.has(attribute.id)) {
      return {
        success: false,
        message: `La caractéristique « ${attribute.name} » est obligatoire.`,
      };
    }
  }

  return {
    success: true,
    categoryName: categorie.name,
    attributes: normalized,
  };
}

export async function ajouterFourniture(data: FournitureData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  const etablissement = await getEtablissementActif();

  if (
    !Number.isInteger(data.listId) ||
    data.listId <= 0 ||
    typeof data.label !== "string" ||
    !data.label.trim() ||
    !Number.isInteger(data.quantity) ||
    data.quantity < 1
  ) {
    return {
      success: false,
      message: "Veuillez vérifier les informations saisies.",
    };
  }

  const liste = await prisma.supplyList.findFirst({
    where: {
      id: data.listId,
      schoolId: etablissement.id,
      status: "DRAFT",
    },
    include: {
      schoolClass: {
        select: {
          level: true,
        },
      },
    },
  });

  if (!liste) {
    return {
      success: false,
      message: "Liste introuvable ou non modifiable.",
    };
  }

  if (data.subjectId !== null) {
    const matiere = await prisma.subject.findFirst({
      where: {
        id: data.subjectId,
        classId: liste.classId,
        isActive: true,
      },
    });

    if (!matiere) {
      return {
        success: false,
        message: "La matière sélectionnée est invalide.",
      };
    }
  }

  const produitValide = await verifierProduit(data.productId);

  if (!produitValide) {
    return {
      success: false,
      message: "Le produit sélectionné est invalide ou indisponible.",
    };
  }

  const verification = await verifierAttributsFourniture(
    data.categoryId ?? null,
    data.attributes ?? [],
    liste.schoolClass.level,
  );

  if (!verification.success) {
    return {
      success: false,
      message: verification.message,
    };
  }

  await prisma.supplyItem.create({
    data: {
      listId: liste.id,
      label: data.label.trim(),
      details: data.details.trim() || null,
      quantity: data.quantity,
      isOptional: data.isOptional,
      subjectId: data.subjectId,
      productId: data.productId,
      categoryId: data.categoryId ?? null,
      categoryName: verification.categoryName,
      attributes: {
        create: verification.attributes,
      },
    },
  });

  revalidatePath(`/espace-etablissement/listes/${liste.id}`);

  return {
    success: true,
    message: "La fourniture a été ajoutée avec succès.",
  };
}

export async function modifierFourniture(
  itemId: number,
  data: ModificationData,
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  const etablissement = await getEtablissementActif();

  if (
    !Number.isInteger(itemId) ||
    itemId <= 0 ||
    typeof data.label !== "string" ||
    !data.label.trim() ||
    !Number.isInteger(data.quantity) ||
    data.quantity < 1 ||
    (data.subjectId !== null &&
      (!Number.isInteger(data.subjectId) || data.subjectId <= 0))
  ) {
    return {
      success: false,
      message: "Veuillez vérifier les informations saisies.",
    };
  }

  const fourniture = await prisma.supplyItem.findFirst({
    where: {
      id: itemId,
      list: {
        schoolId: etablissement.id,
        status: "DRAFT",
      },
    },
    include: {
      list: {
        include: {
          schoolClass: {
            select: {
              level: true,
            },
          },
        },
      },
    },
  });

  if (!fourniture) {
    return {
      success: false,
      message: "Fourniture introuvable ou non modifiable.",
    };
  }

  if (data.subjectId !== null) {
    const matiere = await prisma.subject.findFirst({
      where: {
        id: data.subjectId,
        classId: fourniture.list.classId,
        isActive: true,
      },
    });

    if (!matiere) {
      return {
        success: false,
        message: "La matière sélectionnée est invalide.",
      };
    }
  }

  const produitValide = await verifierProduit(data.productId);

  if (!produitValide) {
    return {
      success: false,
      message: "Le produit sélectionné est invalide ou indisponible.",
    };
  }

  // Les caractéristiques ne sont modifiées que si le formulaire les transmet.
  let verification:
    | {
        success: true;
        categoryName: string | null;
        attributes: NormalizedAttribute[];
      }
    | {
        success: false;
        message: string;
      }
    | null = null;

  if (data.categoryId !== undefined || data.attributes !== undefined) {
    verification = await verifierAttributsFourniture(
      data.categoryId ?? null,
      data.attributes ?? [],
      fourniture.list.schoolClass.level,
    );

    if (!verification.success) {
      return {
        success: false,
        message: verification.message,
      };
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.supplyItem.update({
      where: {
        id: itemId,
      },
      data: {
        label: data.label.trim(),
        details: data.details.trim() || null,
        quantity: data.quantity,
        isOptional: data.isOptional,
        subjectId: data.subjectId,
        productId: data.productId,
        ...(verification && verification.success
          ? {
              categoryId: data.categoryId ?? null,
              categoryName: verification.categoryName,
            }
          : {}),
      },
    });

    if (verification && verification.success) {
      await tx.supplyItemAttribute.deleteMany({
        where: {
          supplyItemId: itemId,
        },
      });

      if (verification.attributes.length > 0) {
        await tx.supplyItemAttribute.createMany({
          data: verification.attributes.map((attribute) => ({
            supplyItemId: itemId,
            ...attribute,
          })),
        });
      }
    }
  });

  revalidatePath(`/espace-etablissement/listes/${fourniture.list.id}`);

  return {
    success: true,
    message: "La fourniture a été modifiée avec succès.",
  };
}

export async function supprimerFourniture(itemId: number) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  const etablissement = await getEtablissementActif();

  if (!Number.isInteger(itemId) || itemId <= 0) {
    return {
      success: false,
      message: "Identifiant de fourniture invalide.",
    };
  }

  const fourniture = await prisma.supplyItem.findFirst({
    where: {
      id: itemId,
      list: {
        schoolId: etablissement.id,
        status: "DRAFT",
      },
    },
    include: {
      list: true,
    },
  });

  if (!fourniture) {
    return {
      success: false,
      message: "Fourniture introuvable ou non supprimable.",
    };
  }

  await prisma.supplyItem.delete({
    where: {
      id: fourniture.id,
    },
  });

  revalidatePath(`/espace-etablissement/listes/${fourniture.list.id}`);

  return {
    success: true,
    message: "La fourniture a été supprimée avec succès.",
  };
}

export async function publierListe(listeId: number) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  const etablissement = await getEtablissementActif();

  if (!Number.isInteger(listeId) || listeId <= 0) {
    return {
      success: false,
      message: "Identifiant de liste invalide.",
    };
  }

  const liste = await prisma.supplyList.findFirst({
    where: {
      id: listeId,
      schoolId: etablissement.id,
      status: "DRAFT",
    },
    include: {
      _count: {
        select: {
          items: true,
        },
      },
    },
  });

  if (!liste) {
    return {
      success: false,
      message: "Liste introuvable ou déjà publiée.",
    };
  }

  if (liste._count.items === 0) {
    return {
      success: false,
      message: "Ajoutez au moins une fourniture avant de publier cette liste.",
    };
  }

  await prisma.supplyList.update({
    where: {
      id: liste.id,
    },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      publishedById: session.user.id,
    },
  });

  revalidatePath(`/espace-etablissement/listes/${liste.id}`);
  revalidatePath("/espace-etablissement/listes");

  return {
    success: true,
    message: "La liste de fournitures a été publiée avec succès.",
  };
}

export async function archiverListe(listeId: number) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté pour effectuer cette action.",
    };
  }

  const etablissement = await getEtablissementActif();

  if (!Number.isInteger(listeId) || listeId <= 0) {
    return {
      success: false,
      message: "Identifiant de liste invalide.",
    };
  }

  const liste = await prisma.supplyList.findFirst({
    where: {
      id: listeId,
      schoolId: etablissement.id,
      status: "PUBLISHED",
    },
  });

  if (!liste) {
    return {
      success: false,
      message: "Cette liste est introuvable ou ne peut pas être archivée.",
    };
  }

  await prisma.supplyList.update({
    where: {
      id: liste.id,
    },
    data: {
      status: "ARCHIVED",
    },
  });

  revalidatePath(`/espace-etablissement/listes/${liste.id}`);
  revalidatePath("/espace-etablissement/listes");

  return {
    success: true,
    message:
      "La liste a été archivée avec succès. Elle n'est désormais plus visible par les parents.",
  };
}

export async function republierListe(listeId: number) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté pour effectuer cette action.",
    };
  }

  const etablissement = await getEtablissementActif();

  if (!Number.isInteger(listeId) || listeId <= 0) {
    return {
      success: false,
      message: "Identifiant de liste invalide.",
    };
  }

  const liste = await prisma.supplyList.findFirst({
    where: {
      id: listeId,
      schoolId: etablissement.id,
      status: "ARCHIVED",
    },
  });

  if (!liste) {
    return {
      success: false,
      message: "Cette liste est introuvable ou ne peut pas être republiée.",
    };
  }

  await prisma.supplyList.update({
    where: {
      id: liste.id,
    },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
      publishedById: session.user.id,
    },
  });

  revalidatePath(`/espace-etablissement/listes/${liste.id}`);
  revalidatePath("/espace-etablissement/listes");

  return {
    success: true,
    message:
      "La liste a été republiée avec succès. Elle est de nouveau accessible aux parents.",
  };
}

type RechercheAttributInput = {
  attributeId: string;
  valueId: string | null;
  value: string;
};

function normaliserTexte(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function calculerCorrespondance(
  label: string,
  categoryName: string | null,
  attributes: RechercheAttributInput[],
  produit: {
    name: string;
    category: { name: string };
    attributes: {
      attributeId: string;
      attributeName: string;
      valueLabel: string;
    }[];
  },
): number {
  let score = 0;

  const nomRecherche = normaliserTexte(label);
  const nomProduit = normaliserTexte(produit.name);

  const motsRecherche = nomRecherche.split(" ").filter((mot) => mot.length > 1);
  const motsProduit = nomProduit.split(" ").filter((mot) => mot.length > 1);

  // Correspondance entre les mots du nom de la fourniture
  // et ceux du produit du catalogue.
  const motsCommuns = motsRecherche.filter((mot) =>
    motsProduit.some(
      (motProduit) =>
        motProduit === mot ||
        motProduit.startsWith(mot) ||
        mot.startsWith(motProduit),
    ),
  );

  if (motsRecherche.length > 0) {
    score += (motsCommuns.length / motsRecherche.length) * 6;
  }

  // Une catégorie identique renforce la correspondance.
  if (
    categoryName &&
    normaliserTexte(categoryName) === normaliserTexte(produit.category.name)
  ) {
    score += 4;
  }

  // Comparaison des caractéristiques.
  for (const saisie of attributes) {
    const attributProduit = produit.attributes.find(
      (attribute) => attribute.attributeId === saisie.attributeId,
    );

    if (!attributProduit) continue;

    const valeurRecherche = normaliserTexte(saisie.value);
    const valeurCatalogue = normaliserTexte(attributProduit.valueLabel);

    if (
      valeurRecherche &&
      valeurCatalogue &&
      valeurRecherche === valeurCatalogue
    ) {
      score += 3;
    }
  }

  return score;
}

export async function rechercherProduitsCorrespondants(
  listId: number,
  label: string,
  categoryId: string | null,
  attributes: RechercheAttributInput[],
) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté.",
      produits: [],
    };
  }

  const etablissement = await getEtablissementActif();

  if (
    !Number.isInteger(listId) ||
    listId <= 0 ||
    typeof label !== "string" ||
    !label.trim() ||
    !Array.isArray(attributes)
  ) {
    return {
      success: false,
      message: "Informations de recherche invalides.",
      produits: [],
    };
  }

  // Vérifier que la liste appartient bien à l'établissement
  // et qu'elle est encore modifiable.
  const liste = await prisma.supplyList.findFirst({
    where: {
      id: listId,
      schoolId: etablissement.id,
      status: "DRAFT",
    },
    select: {
      id: true,
    },
  });

  if (!liste) {
    return {
      success: false,
      message: "Liste introuvable ou non modifiable.",
      produits: [],
    };
  }

  let categoryName: string | null = null;

  if (categoryId) {
    const categorie = await prisma.supplyCategory.findFirst({
      where: {
        id: categoryId,
        isActive: true,
      },
      select: {
        name: true,
      },
    });

    if (!categorie) {
      return {
        success: false,
        message: "La catégorie sélectionnée est invalide.",
        produits: [],
      };
    }

    categoryName = categorie.name;
  }

  const produits = await prisma.product.findMany({
    where: {
      isActive: true,
      category: {
        is: {
          isActive: true,
        },
      },
    },
    select: {
      id: true,
      name: true,
      category: {
        select: {
          name: true,
        },
      },
      attributes: {
        select: {
          attributeId: true,
          attributeName: true,
          valueLabel: true,
        },
      },
    },
  });

  // Cas 1 : aucun produit disponible dans le catalogue.
  if (produits.length === 0) {
    return {
      success: true,
      message:
        "Le catalogue Scolia ne contient pas encore de produits disponibles. Vous pouvez néanmoins ajouter cette fourniture sans association.",
      produits: [],
    };
  }

  // Cas 2 : le catalogue contient des produits.
  const resultats = produits
    .map((produit) => ({
      ...produit,
      score: calculerCorrespondance(label, categoryName, attributes, produit),
    }))
    .filter((produit) => produit.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .map(({ score, ...produit }) => produit);

  return {
    success: true,
    message:
      resultats.length > 0
        ? "Voici les produits qui correspondent le mieux à votre fourniture."
        : "Aucun produit suffisamment proche n'a été trouvé. Vous pouvez conserver votre fourniture sans association.",
    produits: resultats,
  };
}
