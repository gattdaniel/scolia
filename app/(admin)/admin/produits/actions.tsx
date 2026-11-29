"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type ProductAttributeInput = {
  attributeId: string;
  valueId?: string | null;
  value?: string | null;
};

type ProductFormData = {
  name: string;
  categoryId: string;
  attributes: ProductAttributeInput[];
  marginRate: number | null;
};

const PRODUCTS_PATH = "/admin/produits";

// ======================================================
// VÉRIFICATION DES DROITS ADMINISTRATEUR
// ======================================================

async function checkAdminAccess() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false as const,
      message: "Vous devez être connecté.",
    };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      isActive: true,
      isPlatformAdmin: true,
    },
  });

  if (!user || !user.isActive || !user.isPlatformAdmin) {
    return {
      success: false as const,
      message: "Vous n'êtes pas autorisé à effectuer cette action.",
    };
  }

  return { success: true as const };
}

// ======================================================
// VALIDATION DES INFORMATIONS DU PRODUIT
// ======================================================

function validateProduct(data: ProductFormData) {
  if (typeof data.name !== "string") {
    return {
      success: false as const,
      message: "Le nom du produit est obligatoire.",
    };
  }

  const name = data.name.trim();

  if (!name) {
    return {
      success: false as const,
      message: "Le nom du produit est obligatoire.",
    };
  }

  if (name.length > 150) {
    return {
      success: false as const,
      message: "Le nom du produit ne doit pas dépasser 150 caractères.",
    };
  }

  if (typeof data.categoryId !== "string" || !data.categoryId.trim()) {
    return {
      success: false as const,
      message: "Veuillez sélectionner une catégorie valide.",
    };
  }

  if (
    data.marginRate !== null &&
    (typeof data.marginRate !== "number" ||
      !Number.isFinite(data.marginRate) ||
      data.marginRate < 0 ||
      data.marginRate > 100)
  ) {
    return {
      success: false as const,
      message: "La marge doit être comprise entre 0 et 100 %.",
    };
  }

  if (!Array.isArray(data.attributes)) {
    return {
      success: false as const,
      message: "Les caractéristiques du produit sont invalides.",
    };
  }

  return {
    success: true as const,
    name,
    categoryId: data.categoryId.trim(),
    marginRate: data.marginRate,
  };
}

// ======================================================
// PRÉPARATION ET VALIDATION DES CARACTÉRISTIQUES
// ======================================================

async function prepareProductAttributes(
  categoryId: string,
  rawAttributes: ProductAttributeInput[],
) {
  const category = await prisma.supplyCategory.findUnique({
    where: { id: categoryId },
    include: {
      attributes: {
        where: {
          isActive: true,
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

  if (!category || !category.isActive) {
    return {
      success: false as const,
      message: "Cette catégorie est introuvable ou désactivée.",
    };
  }

  const submittedAttributes = new Map<string, ProductAttributeInput>();

  for (const item of rawAttributes) {
    if (
      !item ||
      typeof item.attributeId !== "string" ||
      !item.attributeId.trim()
    ) {
      return {
        success: false as const,
        message: "Une caractéristique transmise est invalide.",
      };
    }

    const attributeId = item.attributeId.trim();

    if (submittedAttributes.has(attributeId)) {
      return {
        success: false as const,
        message:
          "Une caractéristique ne peut être renseignée qu'une seule fois.",
      };
    }

    submittedAttributes.set(attributeId, item);
  }

  const activeAttributeIds = new Set(
    category.attributes.map((attribute) => attribute.id),
  );

  // Refuser les caractéristiques qui n'appartiennent pas
  // à cette catégorie ou qui ne sont plus actives.
  for (const attributeId of submittedAttributes.keys()) {
    if (!activeAttributeIds.has(attributeId)) {
      return {
        success: false as const,
        message:
          "Une caractéristique sélectionnée est invalide ou n'appartient pas à cette catégorie.",
      };
    }
  }

  const preparedAttributes: {
    attributeId: string;
    attributeName: string;
    valueId: string | null;
    valueNumber: number | null;
    valueLabel: string;
  }[] = [];

  for (const attribute of category.attributes) {
    const submitted = submittedAttributes.get(attribute.id);

    const valueId =
      typeof submitted?.valueId === "string" ? submitted.valueId.trim() : "";

    const rawValue =
      typeof submitted?.value === "string" ? submitted.value.trim() : "";

    // ----------------------------------------------
    // CARACTÉRISTIQUE OBLIGATOIRE
    // ----------------------------------------------

    if (!submitted && attribute.isRequired) {
      return {
        success: false as const,
        message: `La caractéristique "${attribute.name}" est obligatoire.`,
      };
    }

    // ----------------------------------------------
    // LISTE DE CHOIX (SELECT)
    // ----------------------------------------------

    if (attribute.type === "SELECT") {
      if (valueId) {
        const selectedValue = attribute.values.find(
          (value) => value.id === valueId,
        );

        if (!selectedValue) {
          return {
            success: false as const,
            message: `La valeur sélectionnée pour "${attribute.name}" est invalide ou désactivée.`,
          };
        }

        preparedAttributes.push({
          attributeId: attribute.id,
          attributeName: attribute.name,
          valueId: selectedValue.id,
          valueNumber: null,
          valueLabel: selectedValue.value,
        });

        continue;
      }

      // Valeur personnalisée autorisée.
      if (rawValue && attribute.allowCustomValue) {
        if (rawValue.length > 100) {
          return {
            success: false as const,
            message: `La valeur de "${attribute.name}" ne doit pas dépasser 100 caractères.`,
          };
        }

        preparedAttributes.push({
          attributeId: attribute.id,
          attributeName: attribute.name,
          valueId: null,
          valueNumber: null,
          valueLabel: rawValue,
        });

        continue;
      }

      // Aucune valeur fournie.
      if (!valueId && !rawValue) {
        if (attribute.isRequired) {
          return {
            success: false as const,
            message: `Veuillez renseigner "${attribute.name}".`,
          };
        }

        continue;
      }

      return {
        success: false as const,
        message: `Veuillez sélectionner une valeur valide pour "${attribute.name}".`,
      };
    }

    // ----------------------------------------------
    // VALEUR NUMÉRIQUE (NUMBER)
    // ----------------------------------------------

    if (attribute.type === "NUMBER") {
      if (!rawValue) {
        if (attribute.isRequired) {
          return {
            success: false as const,
            message: `Veuillez renseigner "${attribute.name}".`,
          };
        }

        continue;
      }

      const normalizedValue = rawValue.replace(",", ".");
      const numericValue = Number(normalizedValue);

      if (!Number.isFinite(numericValue)) {
        return {
          success: false as const,
          message: `La valeur de "${attribute.name}" doit être un nombre valide.`,
        };
      }

      preparedAttributes.push({
        attributeId: attribute.id,
        attributeName: attribute.name,
        valueId: null,
        valueNumber: numericValue,
        valueLabel: normalizedValue,
      });

      continue;
    }

    // ----------------------------------------------
    // TEXTE LIBRE (TEXT)
    // ----------------------------------------------

    if (attribute.type === "TEXT") {
      if (!rawValue) {
        if (attribute.isRequired) {
          return {
            success: false as const,
            message: `Veuillez renseigner "${attribute.name}".`,
          };
        }

        continue;
      }

      if (rawValue.length > 200) {
        return {
          success: false as const,
          message: `La valeur de "${attribute.name}" ne doit pas dépasser 200 caractères.`,
        };
      }

      preparedAttributes.push({
        attributeId: attribute.id,
        attributeName: attribute.name,
        valueId: null,
        valueNumber: null,
        valueLabel: rawValue,
      });
    }
  }

  return {
    success: true as const,
    attributes: preparedAttributes,
  };
}

// ======================================================
// CRÉER UN PRODUIT
// ======================================================

export async function createProduct(data: ProductFormData) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  const validation = validateProduct(data);

  if (!validation.success) return validation;

  try {
    const attributesResult = await prepareProductAttributes(
      validation.categoryId,
      data.attributes,
    );

    if (!attributesResult.success) {
      return attributesResult;
    }

    await prisma.product.create({
      data: {
        name: validation.name,
        categoryId: validation.categoryId,
        marginRate: validation.marginRate,

        attributes: {
          create: attributesResult.attributes,
        },
      },
    });

    revalidatePath(PRODUCTS_PATH);

    return {
      success: true,
      message: "Produit ajouté avec succès.",
    };
  } catch (error) {
    console.error("Erreur création produit :", error);

    return {
      success: false,
      message: "Impossible d'ajouter ce produit.",
    };
  }
}

// ======================================================
// MODIFIER UN PRODUIT
// ======================================================

export async function updateProduct(data: ProductFormData & { id: number }) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  if (
    typeof data.id !== "number" ||
    !Number.isInteger(data.id) ||
    data.id <= 0
  ) {
    return {
      success: false,
      message: "Identifiant de produit invalide.",
    };
  }

  const validation = validateProduct(data);

  if (!validation.success) return validation;

  try {
    const attributesResult = await prepareProductAttributes(
      validation.categoryId,
      data.attributes,
    );

    if (!attributesResult.success) {
      return attributesResult;
    }

    await prisma.$transaction(async (tx) => {
      const existingProduct = await tx.product.findUnique({
        where: {
          id: data.id,
        },
        select: {
          id: true,
          categoryId: true,
        },
      });

      if (!existingProduct) {
        throw new Error("PRODUCT_NOT_FOUND");
      }

      await tx.product.update({
        where: {
          id: data.id,
        },
        data: {
          name: validation.name,
          categoryId: validation.categoryId,
          marginRate: validation.marginRate,
        },
      });

      // Si la catégorie reste identique, on remplace uniquement
      // les caractéristiques encore actives.
      //
      // Les anciennes caractéristiques désactivées sont conservées
      // afin de préserver les informations historiques du produit.

      if (existingProduct.categoryId === validation.categoryId) {
        const activeAttributeIds = attributesResult.attributes.map(
          (attribute) => attribute.attributeId,
        );

        // Supprimer aussi les anciennes valeurs des caractéristiques
        // actives qui ont été laissées vides dans le formulaire.
        const categoryAttributes = await tx.supplyAttribute.findMany({
          where: {
            categoryId: validation.categoryId,
            isActive: true,
          },
          select: {
            id: true,
          },
        });

        const attributeIdsToReplace = categoryAttributes.map(
          (attribute) => attribute.id,
        );

        if (attributeIdsToReplace.length > 0) {
          await tx.productAttribute.deleteMany({
            where: {
              productId: data.id,
              attributeId: {
                in: attributeIdsToReplace,
              },
            },
          });
        }

        // activeAttributeIds est utilisé ici pour expliciter
        // les caractéristiques effectivement renseignées.
        if (activeAttributeIds.length > 0) {
          await tx.productAttribute.createMany({
            data: attributesResult.attributes.map((attribute) => ({
              productId: data.id,
              ...attribute,
            })),
          });
        }
      } else {
        // Si la catégorie change, les caractéristiques de l'ancienne
        // catégorie ne doivent pas rester associées au produit.
        await tx.productAttribute.deleteMany({
          where: {
            productId: data.id,
          },
        });

        if (attributesResult.attributes.length > 0) {
          await tx.productAttribute.createMany({
            data: attributesResult.attributes.map((attribute) => ({
              productId: data.id,
              ...attribute,
            })),
          });
        }
      }
    });

    revalidatePath(PRODUCTS_PATH);
    revalidatePath(`${PRODUCTS_PATH}/${data.id}`);

    return {
      success: true,
      message: "Produit modifié avec succès.",
    };
  } catch (error) {
    console.error("Erreur modification produit :", error);

    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") {
      return {
        success: false,
        message: "Produit introuvable.",
      };
    }

    return {
      success: false,
      message: "Impossible de modifier ce produit.",
    };
  }
}

// ======================================================
// ACTIVER / DÉSACTIVER UN PRODUIT
// ======================================================

export async function toggleProductStatus(id: number) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  if (typeof id !== "number" || !Number.isInteger(id) || id <= 0) {
    return {
      success: false,
      message: "Identifiant de produit invalide.",
    };
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!product) {
      return {
        success: false,
        message: "Produit introuvable.",
      };
    }

    await prisma.product.update({
      where: { id },
      data: {
        isActive: !product.isActive,
      },
    });

    revalidatePath(PRODUCTS_PATH);
    revalidatePath(`${PRODUCTS_PATH}/${id}`);

    return {
      success: true,
      message: product.isActive
        ? "Produit désactivé avec succès."
        : "Produit réactivé avec succès.",
    };
  } catch (error) {
    console.error("Erreur changement statut produit :", error);

    return {
      success: false,
      message: "Impossible de modifier le statut du produit.",
    };
  }
}

// ======================================================
// RÉCUPÉRER LES OPTIONS DU FORMULAIRE PRODUIT
// ======================================================

export async function getProductFormOptions() {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  try {
    const categories = await prisma.supplyCategory.findMany({
      where: {
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
      include: {
        attributes: {
          where: {
            isActive: true,
          },
          orderBy: {
            name: "asc",
          },
          include: {
            values: {
              where: {
                isActive: true,
              },
              orderBy: {
                value: "asc",
              },
            },
          },
        },
      },
    });

    return {
      success: true as const,
      categories: categories.map((category) => ({
        id: category.id,
        name: category.name,
        attributes: category.attributes.map((attribute) => ({
          id: attribute.id,
          name: attribute.name,
          type: attribute.type,
          isRequired: attribute.isRequired,
          allowCustomValue: attribute.allowCustomValue,
          values: attribute.values.map((value) => ({
            id: value.id,
            value: value.value,
          })),
        })),
      })),
    };
  } catch (error) {
    console.error("Erreur récupération options produit :", error);

    return {
      success: false as const,
      message: "Impossible de charger les catégories et caractéristiques.",
    };
  }
}
