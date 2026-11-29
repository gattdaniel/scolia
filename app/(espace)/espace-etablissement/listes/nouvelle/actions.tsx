"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";

export async function creerListe(classId: number) {
  // 1. Vérifier la session
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  // 2. Récupérer l'établissement actif
  const etablissement = await getEtablissementActif();

  // 3. Calculer automatiquement l'année scolaire
  const dateActuelle = new Date();
  const anneeActuelle = dateActuelle.getFullYear();
  const moisActuel = dateActuelle.getMonth();

  const anneeDebut = moisActuel >= 8 ? anneeActuelle : anneeActuelle - 1;

  const schoolYear = `${anneeDebut}-${anneeDebut + 1}`;

  // 4. Vérifier que la classe appartient à l'établissement
  const classe = await prisma.schoolClass.findFirst({
    where: {
      id: classId,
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

  // 5. Vérifier si une liste existe déjà
  const listeExistante = await prisma.supplyList.findUnique({
    where: {
      schoolId_classId_schoolYear: {
        schoolId: etablissement.id,
        classId,
        schoolYear,
      },
    },
  });

  if (listeExistante) {
    return {
      success: false,
      message:
        "Une liste existe déjà pour cette classe et cette année scolaire.",
    };
  }

  // 6. Créer la liste en brouillon
  const liste = await prisma.supplyList.create({
    data: {
      schoolId: etablissement.id,
      classId,
      schoolYear,
      status: "DRAFT",
      createdById: session.user.id,
    },
  });

  revalidatePath("/espace-etablissement/listes");

  return {
    success: true,
    message: "La liste a été créée avec succès.",
    listId: liste.id,
  };
}
