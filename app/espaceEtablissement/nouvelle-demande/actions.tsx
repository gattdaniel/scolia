"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendAdminNotification } from "@/lib/notifications";

export async function createSchoolRequest(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const type = String(formData.get("type") ?? "").trim();
  const language = String(formData.get("language") ?? "").trim();

  if (!name || !city) {
    throw new Error("Le nom et la ville sont obligatoires.");
  }

  const request = await prisma.schoolCreationRequest.create({
    data: {
      name,
      city,
      type: type || null,
      language: language || null,
      requestedById: session.user.id,
    },
  });

  await sendAdminNotification({
    subject: "Nouvelle demande de création d'établissement",
    title: "Nouvelle demande d'établissement",
    message:
      "Un utilisateur vient de soumettre une demande de création sur Scolia.",
    details: [
      `Établissement : ${name}`,
      `Ville : ${city}`,
      `Type : ${type || "Non précisé"}`,
      `Langue : ${language || "Non précisée"}`,
      `Demandeur : ${session.user.name}`,
      `E-mail : ${session.user.email}`,
      `Référence : ${request.id}`,
    ],
  });

  redirect("/espaceEtablissement/nouvelle-demande?success=1");
}
