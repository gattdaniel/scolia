"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type SchoolLevel = "MATERNAL" | "PRIMARY" | "SECONDARY";
type AttributeType = "SELECT" | "NUMBER" | "TEXT";

type CategoryFormData = {
  name: string;
  description: string | null;
  levels: SchoolLevel[];
};

type AttributeFormData = {
  categoryId: string;
  name: string;
  type: AttributeType;
  isRequired: boolean;
  allowCustomValue: boolean;
  levels: SchoolLevel[];
  values: string[];
};

const LEVELS: SchoolLevel[] = ["MATERNAL", "PRIMARY", "SECONDARY"];
const ATTRIBUTE_TYPES: AttributeType[] = ["SELECT", "NUMBER", "TEXT"];

const CATEGORY_PATH = "/admin/referentiel/categories";

function generateSlug(name: string) {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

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
// VALIDATION CATÉGORIE
// ======================================================

function validateCategory(data: CategoryFormData) {
  const name = data.name.trim();
  const description = data.description?.trim() || null;

  if (!name) {
    return {
      success: false as const,
      message: "Le nom de la catégorie est obligatoire.",
    };
  }

  if (name.length > 100) {
    return {
      success: false as const,
      message: "Le nom ne doit pas dépasser 100 caractères.",
    };
  }

  if (description && description.length > 500) {
    return {
      success: false as const,
      message: "La description ne doit pas dépasser 500 caractères.",
    };
  }

  if (
    !Array.isArray(data.levels) ||
    data.levels.length === 0 ||
    data.levels.some((level) => !LEVELS.includes(level))
  ) {
    return {
      success: false as const,
      message: "Sélectionnez au moins un niveau scolaire valide.",
    };
  }

  const slug = generateSlug(name);

  if (!slug) {
    return {
      success: false as const,
      message: "Impossible de générer un identifiant à partir de ce nom.",
    };
  }

  return {
    success: true as const,
    name,
    description,
    slug,
    levels: [...new Set(data.levels)],
  };
}

// ======================================================
// VALIDATION CARACTÉRISTIQUE
// ======================================================

function validateAttribute(data: AttributeFormData) {
  if (typeof data.categoryId !== "string" || !data.categoryId.trim()) {
    return {
      success: false as const,
      message: "Catégorie invalide.",
    };
  }

  if (typeof data.name !== "string") {
    return {
      success: false as const,
      message: "Le nom de la caractéristique est obligatoire.",
    };
  }

  const name = data.name.trim();

  if (!name || name.length > 100) {
    return {
      success: false as const,
      message: "Le nom doit contenir entre 1 et 100 caractères.",
    };
  }

  if (!ATTRIBUTE_TYPES.includes(data.type)) {
    return {
      success: false as const,
      message: "Type de caractéristique invalide.",
    };
  }

  if (
    typeof data.isRequired !== "boolean" ||
    typeof data.allowCustomValue !== "boolean"
  ) {
    return {
      success: false as const,
      message: "Paramètres de caractéristique invalides.",
    };
  }

  if (
    !Array.isArray(data.levels) ||
    data.levels.length === 0 ||
    data.levels.some((level) => !LEVELS.includes(level))
  ) {
    return {
      success: false as const,
      message: "Sélectionnez au moins un niveau scolaire valide.",
    };
  }

  if (data.type !== "SELECT" && data.allowCustomValue) {
    return {
      success: false as const,
      message:
        "Les valeurs personnalisées sont uniquement disponibles pour les listes de choix.",
    };
  }

  if (!Array.isArray(data.values)) {
    return {
      success: false as const,
      message: "Liste de valeurs invalide.",
    };
  }

  if (data.type !== "SELECT" && data.values.length > 0) {
    return {
      success: false as const,
      message:
        "Seules les caractéristiques de type liste acceptent des valeurs.",
    };
  }

  const values = data.values
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.trim())
    .filter(Boolean);

  if (values.some((value) => value.length > 100)) {
    return {
      success: false as const,
      message: "Une valeur ne doit pas dépasser 100 caractères.",
    };
  }

  const uniqueValues = [...new Set(values)];

  if (data.type === "SELECT" && uniqueValues.length !== values.length) {
    return {
      success: false as const,
      message: "Les valeurs proposées ne doivent pas être en double.",
    };
  }

  const slug = generateSlug(name);

  if (!slug) {
    return {
      success: false as const,
      message: "Impossible de générer un identifiant.",
    };
  }

  return {
    success: true as const,
    categoryId: data.categoryId,
    name,
    slug,
    type: data.type,
    isRequired: data.isRequired,
    allowCustomValue: data.type === "SELECT" && data.allowCustomValue,
    levels: [...new Set(data.levels)],
    values: uniqueValues,
  };
}

// ======================================================
// CRÉER UNE CATÉGORIE
// ======================================================

export async function createCategory(data: CategoryFormData) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  const validation = validateCategory(data);

  if (!validation.success) return validation;

  try {
    await prisma.supplyCategory.create({
      data: {
        name: validation.name,
        slug: validation.slug,
        description: validation.description,
        levels: {
          create: validation.levels.map((level) => ({ level })),
        },
      },
    });

    revalidatePath(CATEGORY_PATH);

    return {
      success: true,
      message: "Catégorie ajoutée avec succès.",
    };
  } catch (error) {
    console.error("Erreur création catégorie :", error);

    return {
      success: false,
      message:
        "Impossible d'ajouter cette catégorie. Vérifiez qu'elle n'existe pas déjà.",
    };
  }
}

// ======================================================
// MODIFIER UNE CATÉGORIE
// ======================================================

export async function updateCategory(data: CategoryFormData & { id: string }) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  if (typeof data.id !== "string" || !data.id.trim()) {
    return {
      success: false,
      message: "Identifiant de catégorie invalide.",
    };
  }

  const validation = validateCategory(data);

  if (!validation.success) return validation;

  try {
    await prisma.$transaction(async (tx) => {
      const category = await tx.supplyCategory.findUnique({
        where: { id: data.id },
        select: { id: true },
      });

      if (!category) throw new Error("CATEGORY_NOT_FOUND");

      const attributeLevels = await tx.supplyAttributeLevel.findMany({
        where: {
          attribute: {
            categoryId: data.id,
            isActive: true,
          },
        },
        select: { level: true },
      });

      const selectedLevels = new Set(validation.levels);

      const hasIncompatibleAttribute = attributeLevels.some(
        (item) => !selectedLevels.has(item.level as SchoolLevel),
      );

      if (hasIncompatibleAttribute) {
        throw new Error("INCOMPATIBLE_ATTRIBUTE_LEVELS");
      }

      await tx.supplyCategory.update({
        where: { id: data.id },
        data: {
          name: validation.name,
          description: validation.description,
        },
      });

      await tx.supplyCategoryLevel.deleteMany({
        where: {
          categoryId: data.id,
          level: { notIn: validation.levels },
        },
      });

      for (const level of validation.levels) {
        await tx.supplyCategoryLevel.upsert({
          where: {
            categoryId_level: {
              categoryId: data.id,
              level,
            },
          },
          create: {
            categoryId: data.id,
            level,
          },
          update: {},
        });
      }
    });

    revalidatePath(CATEGORY_PATH);

    return {
      success: true,
      message: "Catégorie modifiée avec succès.",
    };
  } catch (error) {
    console.error("Erreur modification catégorie :", error);

    if (error instanceof Error) {
      if (error.message === "CATEGORY_NOT_FOUND") {
        return {
          success: false,
          message: "Catégorie introuvable.",
        };
      }

      if (error.message === "INCOMPATIBLE_ATTRIBUTE_LEVELS") {
        return {
          success: false,
          message:
            "Certains attributs utilisent encore des niveaux que vous souhaitez retirer. Modifiez d'abord leur applicabilité.",
        };
      }
    }

    return {
      success: false,
      message: "Impossible de modifier cette catégorie.",
    };
  }
}

// ======================================================
// ACTIVER / DÉSACTIVER UNE CATÉGORIE
// ======================================================

export async function toggleCategoryStatus(id: string) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  if (typeof id !== "string" || !id.trim()) {
    return {
      success: false,
      message: "Identifiant de catégorie invalide.",
    };
  }

  try {
    const category = await prisma.supplyCategory.findUnique({
      where: { id },
      select: {
        id: true,
        isActive: true,
      },
    });

    if (!category) {
      return {
        success: false,
        message: "Catégorie introuvable.",
      };
    }

    await prisma.supplyCategory.update({
      where: { id },
      data: { isActive: !category.isActive },
    });

    revalidatePath(CATEGORY_PATH);

    return {
      success: true,
      message: category.isActive
        ? "Catégorie désactivée avec succès."
        : "Catégorie réactivée avec succès.",
    };
  } catch (error) {
    console.error("Erreur changement statut catégorie :", error);

    return {
      success: false,
      message: "Impossible de modifier le statut de la catégorie.",
    };
  }
}

// ======================================================
// CRÉER UNE CARACTÉRISTIQUE
// ======================================================

export async function createAttribute(data: AttributeFormData) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  const validation = validateAttribute(data);

  if (!validation.success) return validation;

  try {
    await prisma.$transaction(async (tx) => {
      const category = await tx.supplyCategory.findUnique({
        where: { id: validation.categoryId },
        include: {
          levels: true,
        },
      });

      if (!category || !category.isActive) {
        throw new Error("CATEGORY_UNAVAILABLE");
      }

      const categoryLevels = new Set(
        category.levels.map((level) => level.level),
      );

      const incompatibleLevel = validation.levels.some(
        (level) => !categoryLevels.has(level),
      );

      if (incompatibleLevel) {
        throw new Error("INCOMPATIBLE_LEVELS");
      }

      const existingAttribute = await tx.supplyAttribute.findUnique({
        where: {
          categoryId_slug: {
            categoryId: validation.categoryId,
            slug: validation.slug,
          },
        },
      });

      if (existingAttribute) {
        throw new Error("ATTRIBUTE_ALREADY_EXISTS");
      }

      await tx.supplyAttribute.create({
        data: {
          categoryId: validation.categoryId,
          name: validation.name,
          slug: validation.slug,
          type: validation.type,
          isRequired: validation.isRequired,
          allowCustomValue: validation.allowCustomValue,
          levels: {
            create: validation.levels.map((level) => ({ level })),
          },
          values: {
            create: validation.values.map((value) => ({
              value,
              slug: generateSlug(value),
            })),
          },
        },
      });
    });

    revalidatePath(CATEGORY_PATH);
    revalidatePath(`${CATEGORY_PATH}/${validation.categoryId}`);

    return {
      success: true,
      message: "Caractéristique ajoutée avec succès.",
    };
  } catch (error) {
    console.error("Erreur création caractéristique :", error);

    if (error instanceof Error) {
      if (error.message === "CATEGORY_UNAVAILABLE") {
        return {
          success: false,
          message: "Cette catégorie est introuvable ou désactivée.",
        };
      }

      if (error.message === "INCOMPATIBLE_LEVELS") {
        return {
          success: false,
          message:
            "Les niveaux sélectionnés ne sont pas tous autorisés pour cette catégorie.",
        };
      }

      if (error.message === "ATTRIBUTE_ALREADY_EXISTS") {
        return {
          success: false,
          message: "Une caractéristique portant ce nom existe déjà.",
        };
      }
    }

    return {
      success: false,
      message: "Impossible de créer cette caractéristique.",
    };
  }
}

// ======================================================
// MODIFIER UNE CARACTÉRISTIQUE
// ======================================================

export async function updateAttribute(
  data: AttributeFormData & { id: string },
) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  if (typeof data.id !== "string" || !data.id.trim()) {
    return {
      success: false,
      message: "Identifiant de caractéristique invalide.",
    };
  }

  const validation = validateAttribute(data);

  if (!validation.success) return validation;

  try {
    await prisma.$transaction(async (tx) => {
      const attribute = await tx.supplyAttribute.findUnique({
        where: { id: data.id },
        include: {
          values: true,
        },
      });

      if (!attribute) {
        throw new Error("ATTRIBUTE_NOT_FOUND");
      }

      if (attribute.categoryId !== validation.categoryId) {
        throw new Error("CATEGORY_MISMATCH");
      }

      const category = await tx.supplyCategory.findUnique({
        where: { id: validation.categoryId },
        include: {
          levels: true,
        },
      });

      if (!category || !category.isActive) {
        throw new Error("CATEGORY_UNAVAILABLE");
      }

      const categoryLevels = new Set(
        category.levels.map((level) => level.level),
      );

      const incompatibleLevel = validation.levels.some(
        (level) => !categoryLevels.has(level),
      );

      if (incompatibleLevel) {
        throw new Error("INCOMPATIBLE_LEVELS");
      }

      // Mettre à jour les informations principales.
      await tx.supplyAttribute.update({
        where: { id: data.id },
        data: {
          name: validation.name,
          type: validation.type,
          isRequired: validation.isRequired,
          allowCustomValue: validation.allowCustomValue,
        },
      });

      // Synchroniser les niveaux applicables.
      await tx.supplyAttributeLevel.deleteMany({
        where: {
          attributeId: data.id,
          level: {
            notIn: validation.levels,
          },
        },
      });

      for (const level of validation.levels) {
        await tx.supplyAttributeLevel.upsert({
          where: {
            attributeId_level: {
              attributeId: data.id,
              level,
            },
          },
          create: {
            attributeId: data.id,
            level,
          },
          update: {},
        });
      }

      // Désactiver les anciennes valeurs qui ne sont plus proposées.
      // On les conserve pour ne pas supprimer les références historiques.
      const newValueSlugs = validation.values.map((value) =>
        generateSlug(value),
      );

      await tx.supplyAttributeValue.updateMany({
        where: {
          attributeId: data.id,
          isActive: true,
          slug: {
            notIn: newValueSlugs.length > 0 ? newValueSlugs : ["__none__"],
          },
        },
        data: {
          isActive: false,
        },
      });

      // Créer ou réactiver les valeurs proposées.
      for (const value of validation.values) {
        const slug = generateSlug(value);

        await tx.supplyAttributeValue.upsert({
          where: {
            attributeId_slug: {
              attributeId: data.id,
              slug,
            },
          },
          create: {
            attributeId: data.id,
            value,
            slug,
          },
          update: {
            value,
            isActive: true,
          },
        });
      }

      // Si le type n'est plus SELECT, désactiver les anciennes valeurs.
      if (validation.type !== "SELECT") {
        await tx.supplyAttributeValue.updateMany({
          where: {
            attributeId: data.id,
            isActive: true,
          },
          data: {
            isActive: false,
          },
        });
      }
    });

    revalidatePath(CATEGORY_PATH);
    revalidatePath(`${CATEGORY_PATH}/${validation.categoryId}`);

    return {
      success: true,
      message: "Caractéristique modifiée avec succès.",
    };
  } catch (error) {
    console.error("Erreur modification caractéristique :", error);

    if (error instanceof Error) {
      if (error.message === "ATTRIBUTE_NOT_FOUND") {
        return {
          success: false,
          message: "Caractéristique introuvable.",
        };
      }

      if (error.message === "CATEGORY_MISMATCH") {
        return {
          success: false,
          message: "Cette caractéristique n'appartient pas à cette catégorie.",
        };
      }

      if (error.message === "CATEGORY_UNAVAILABLE") {
        return {
          success: false,
          message: "Cette catégorie est introuvable ou désactivée.",
        };
      }

      if (error.message === "INCOMPATIBLE_LEVELS") {
        return {
          success: false,
          message:
            "Les niveaux sélectionnés ne sont pas tous autorisés pour cette catégorie.",
        };
      }
    }

    return {
      success: false,
      message: "Impossible de modifier cette caractéristique.",
    };
  }
}

// ======================================================
// ACTIVER / DÉSACTIVER UNE CARACTÉRISTIQUE
// ======================================================

export async function toggleAttributeStatus(id: string) {
  const access = await checkAdminAccess();

  if (!access.success) return access;

  if (typeof id !== "string" || !id.trim()) {
    return {
      success: false,
      message: "Identifiant de caractéristique invalide.",
    };
  }

  try {
    const attribute = await prisma.supplyAttribute.findUnique({
      where: { id },
      select: {
        id: true,
        categoryId: true,
        isActive: true,
      },
    });

    if (!attribute) {
      return {
        success: false,
        message: "Caractéristique introuvable.",
      };
    }

    await prisma.supplyAttribute.update({
      where: { id },
      data: {
        isActive: !attribute.isActive,
      },
    });

    revalidatePath(CATEGORY_PATH);
    revalidatePath(`${CATEGORY_PATH}/${attribute.categoryId}`);

    return {
      success: true,
      message: attribute.isActive
        ? "Caractéristique désactivée avec succès."
        : "Caractéristique réactivée avec succès.",
    };
  } catch (error) {
    console.error("Erreur changement statut caractéristique :", error);

    return {
      success: false,
      message: "Impossible de modifier le statut de la caractéristique.",
    };
  }
}
