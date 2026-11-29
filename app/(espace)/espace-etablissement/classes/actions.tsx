"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";
import { SchoolLevel } from "@/generated/prisma/enums";

export async function creerClasse(nom: string, niveau: SchoolLevel) {
  try {
    const nomClasse = nom.trim();

    // Validation du nom
    if (!nomClasse) {
      return {
        success: false,
        message: "Le nom de la classe est obligatoire.",
      };
    }

    if (nomClasse.length > 50) {
      return {
        success: false,
        message: "Le nom de la classe ne doit pas dépasser 50 caractères.",
      };
    }

    // Validation du niveau scolaire
    const niveauxAutorises = Object.values(SchoolLevel);

    if (!niveauxAutorises.includes(niveau)) {
      return {
        success: false,
        message: "Veuillez sélectionner un niveau scolaire valide.",
      };
    }

    const etablissement = await getEtablissementActif();

    // Vérifier si la classe existe déjà
    const classeExistante = await prisma.schoolClass.findFirst({
      where: {
        schoolId: etablissement.id,
        name: {
          equals: nomClasse,
          mode: "insensitive",
        },
      },
    });

    if (classeExistante) {
      return {
        success: false,
        message: "Une classe portant ce nom existe déjà.",
      };
    }

    // Créer la classe avec son niveau scolaire
    await prisma.schoolClass.create({
      data: {
        name: nomClasse,
        schoolId: etablissement.id,
        level: niveau,
      },
    });

    revalidatePath("/espace-etablissement/classes");

    return {
      success: true,
      message: "La classe a été créée avec succès.",
    };
  } catch (error) {
    console.error("Erreur lors de la création de la classe :", error);

    return {
      success: false,
      message: "Une erreur est survenue lors de la création de la classe.",
    };
  }
}

export async function modifierClasse(
  classeId: number,
  nouveauNom: string,
  nouveauNiveau: SchoolLevel,
) {
  try {
    const nomClasse = nouveauNom.trim();

    if (!Number.isInteger(classeId) || classeId <= 0) {
      return {
        success: false,
        message: "Identifiant de classe invalide.",
      };
    }

    if (!nomClasse) {
      return {
        success: false,
        message: "Le nom de la classe est obligatoire.",
      };
    }

    if (nomClasse.length > 50) {
      return {
        success: false,
        message: "Le nom de la classe ne doit pas dépasser 50 caractères.",
      };
    }

    const niveauxAutorises = Object.values(SchoolLevel);

    if (!niveauxAutorises.includes(nouveauNiveau)) {
      return {
        success: false,
        message: "Veuillez sélectionner un niveau scolaire valide.",
      };
    }

    const etablissement = await getEtablissementActif();

    const classe = await prisma.schoolClass.findFirst({
      where: {
        id: classeId,
        schoolId: etablissement.id,
        isActive: true,
      },
    });

    if (!classe) {
      return {
        success: false,
        message: "Classe introuvable.",
      };
    }

    const classeExistante = await prisma.schoolClass.findFirst({
      where: {
        schoolId: etablissement.id,
        name: {
          equals: nomClasse,
          mode: "insensitive",
        },
        id: {
          not: classeId,
        },
      },
    });

    if (classeExistante) {
      return {
        success: false,
        message: "Une autre classe porte déjà ce nom.",
      };
    }

    await prisma.schoolClass.update({
      where: {
        id: classeId,
      },
      data: {
        name: nomClasse,
        level: nouveauNiveau,
      },
    });

    revalidatePath("/espace-etablissement/classes");

    return {
      success: true,
      message: "La classe a été modifiée avec succès.",
    };
  } catch (error) {
    console.error("Erreur lors de la modification de la classe :", error);

    return {
      success: false,
      message: "Une erreur est survenue lors de la modification de la classe.",
    };
  }
}

export async function desactiverClasse(classeId: number) {
  try {
    if (!Number.isInteger(classeId) || classeId <= 0) {
      return {
        success: false,
        message: "Identifiant de classe invalide.",
      };
    }

    const etablissement = await getEtablissementActif();

    const classe = await prisma.schoolClass.findFirst({
      where: {
        id: classeId,
        schoolId: etablissement.id,
        isActive: true,
      },
    });

    if (!classe) {
      return {
        success: false,
        message: "Classe introuvable ou déjà désactivée.",
      };
    }

    await prisma.schoolClass.update({
      where: {
        id: classeId,
      },
      data: {
        isActive: false,
      },
    });

    revalidatePath("/espace-etablissement/classes");

    return {
      success: true,
      message: "La classe a été désactivée avec succès.",
    };
  } catch (error) {
    console.error("Erreur lors de la désactivation de la classe :", error);

    return {
      success: false,
      message: "Une erreur est survenue lors de la désactivation de la classe.",
    };
  }
}

export async function reactiverClasse(classeId: number) {
  try {
    if (!Number.isInteger(classeId) || classeId <= 0) {
      return {
        success: false,
        message: "Identifiant de classe invalide.",
      };
    }

    const etablissement = await getEtablissementActif();

    const classe = await prisma.schoolClass.findFirst({
      where: {
        id: classeId,
        schoolId: etablissement.id,
        isActive: false,
      },
    });

    if (!classe) {
      return {
        success: false,
        message: "Classe introuvable ou déjà active.",
      };
    }

    await prisma.schoolClass.update({
      where: {
        id: classeId,
      },
      data: {
        isActive: true,
      },
    });

    revalidatePath("/espace-etablissement/classes");

    return {
      success: true,
      message: "La classe a été réactivée avec succès.",
    };
  } catch (error) {
    console.error("Erreur lors de la réactivation de la classe :", error);

    return {
      success: false,
      message: "Une erreur est survenue lors de la réactivation de la classe.",
    };
  }
}
