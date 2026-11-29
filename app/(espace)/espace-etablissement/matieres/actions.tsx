"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";

// Ajouter une matière
export async function creerMatiere(classeId: number, nom: string) {
  const nomNettoye = nom.trim();

  if (!Number.isInteger(classeId) || classeId <= 0) {
    return { success: false, message: "Classe invalide." };
  }

  if (!nomNettoye || nomNettoye.length > 50) {
    return {
      success: false,
      message: "Le nom doit contenir entre 1 et 50 caractères.",
    };
  }

  try {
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
        message: "Cette classe est introuvable ou inactive.",
      };
    }

    const existante = await prisma.subject.findFirst({
      where: {
        classId: classeId,
        name: { equals: nomNettoye, mode: "insensitive" },
      },
    });

    if (existante) {
      return {
        success: false,
        message: "Cette matière existe déjà dans cette classe.",
      };
    }

    await prisma.subject.create({
      data: {
        name: nomNettoye,
        classId: classeId,
      },
    });

    revalidatePath("/espace-etablissement/matieres");

    return { success: true, message: "Matière ajoutée avec succès." };
  } catch (error) {
    console.error("Erreur lors de la création de la matière :", error);
    return {
      success: false,
      message: "Une erreur est survenue pendant la création.",
    };
  }
}

// Modifier une matière
export async function modifierMatiere(matiereId: number, nouveauNom: string) {
  const nomNettoye = nouveauNom.trim();

  if (!Number.isInteger(matiereId) || matiereId <= 0) {
    return { success: false, message: "Matière invalide." };
  }

  if (!nomNettoye || nomNettoye.length > 50) {
    return {
      success: false,
      message: "Le nom doit contenir entre 1 et 50 caractères.",
    };
  }

  try {
    const etablissement = await getEtablissementActif();

    const matiere = await prisma.subject.findFirst({
      where: {
        id: matiereId,
        schoolClass: {
          schoolId: etablissement.id,
        },
        isActive: true,
      },
    });

    if (!matiere) {
      return {
        success: false,
        message: "Cette matière est introuvable ou inactive.",
      };
    }

    const doublon = await prisma.subject.findFirst({
      where: {
        classId: matiere.classId,
        name: { equals: nomNettoye, mode: "insensitive" },
        id: { not: matiereId },
      },
    });

    if (doublon) {
      return {
        success: false,
        message: "Une matière portant ce nom existe déjà dans cette classe.",
      };
    }

    await prisma.subject.update({
      where: { id: matiereId },
      data: { name: nomNettoye },
    });

    revalidatePath("/espace-etablissement/matieres");

    return { success: true, message: "Matière modifiée avec succès." };
  } catch (error) {
    console.error("Erreur lors de la modification de la matière :", error);
    return {
      success: false,
      message: "Une erreur est survenue pendant la modification.",
    };
  }
}

// Désactiver une matière
export async function desactiverMatiere(matiereId: number) {
  if (!Number.isInteger(matiereId) || matiereId <= 0) {
    return { success: false, message: "Matière invalide." };
  }

  try {
    const etablissement = await getEtablissementActif();

    const matiere = await prisma.subject.findFirst({
      where: {
        id: matiereId,
        schoolClass: {
          schoolId: etablissement.id,
        },
        isActive: true,
      },
    });

    if (!matiere) {
      return {
        success: false,
        message: "Cette matière est introuvable ou déjà désactivée.",
      };
    }

    await prisma.subject.update({
      where: { id: matiereId },
      data: { isActive: false },
    });

    revalidatePath("/espace-etablissement/matieres");

    return { success: true, message: "Matière désactivée avec succès." };
  } catch (error) {
    console.error("Erreur lors de la désactivation de la matière :", error);
    return {
      success: false,
      message: "Une erreur est survenue pendant la désactivation.",
    };
  }
}

// Réactiver une matière
export async function reactiverMatiere(matiereId: number) {
  if (!Number.isInteger(matiereId) || matiereId <= 0) {
    return { success: false, message: "Matière invalide." };
  }

  try {
    const etablissement = await getEtablissementActif();

    const matiere = await prisma.subject.findFirst({
      where: {
        id: matiereId,
        schoolClass: {
          schoolId: etablissement.id,
        },
        isActive: false,
      },
    });

    if (!matiere) {
      return {
        success: false,
        message: "Cette matière est introuvable ou déjà active.",
      };
    }

    const classe = await prisma.schoolClass.findFirst({
      where: {
        id: matiere.classId,
        schoolId: etablissement.id,
        isActive: true,
      },
    });

    if (!classe) {
      return {
        success: false,
        message:
          "Impossible de réactiver une matière dans une classe inactive.",
      };
    }

    await prisma.subject.update({
      where: { id: matiereId },
      data: { isActive: true },
    });

    revalidatePath("/espace-etablissement/matieres");

    return { success: true, message: "Matière réactivée avec succès." };
  } catch (error) {
    console.error("Erreur lors de la réactivation de la matière :", error);
    return {
      success: false,
      message: "Une erreur est survenue pendant la réactivation.",
    };
  }
}
