"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function resubmitMembershipRequest(formData: FormData) {
  // 1. Vérifier la session
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  // 2. Récupérer les données
  const schoolId = Number(formData.get("schoolId"));
  const fonction = String(formData.get("fonction") ?? "").trim();
  const telephone = String(formData.get("telephone") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const declaration = formData.get("declaration");

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    redirect("/espace-etablissement/rejoindre");
  }

  const url = `/espace-etablissement/rejoindre/${schoolId}/modifier`;

  // 3. Valider la fonction
  const fonctionsAutorisees = [
    "Directeur",
    "Proviseur",
    "Principal",
    "Promoteur",
    "Autre",
  ];

  if (!fonctionsAutorisees.includes(fonction)) {
    redirect(`${url}?error=fonction`);
  }

  // 4. Valider le téléphone
  const nombreChiffres = telephone.replace(/\D/g, "").length;

  if (
    !/^[+()\d\s.-]+$/.test(telephone) ||
    nombreChiffres < 8 ||
    nombreChiffres > 15
  ) {
    redirect(`${url}?error=telephone`);
  }

  // 5. Valider le message
  if (message.length > 500) {
    redirect(`${url}?error=message`);
  }

  if (declaration !== "on") {
    redirect(`${url}?error=declaration`);
  }

  // 6. Modifier uniquement la demande refusée de cet utilisateur
  const result = await prisma.schoolMembership.updateMany({
    where: {
      userId: session.user.id,
      schoolId,
      status: "REJECTED",
    },
    data: {
      requestedPosition: fonction,
      professionalPhone: telephone,
      requestMessage: message || null,
      status: "PENDING",
      requestedAt: new Date(),
      verificationNote: null,
      verifiedAt: null,
      verifiedById: null,
    },
  });

  if (result.count === 0) {
    redirect(`/espace-etablissement/rejoindre/${schoolId}`);
  }

  // 7. Actualiser les pages concernées
  revalidatePath("/espace-etablissement/rejoindre");
  revalidatePath("/espace-etablissement/en-attente");
  revalidatePath("/admin/demandes");

  redirect("/espace-etablissement/en-attente");
}
