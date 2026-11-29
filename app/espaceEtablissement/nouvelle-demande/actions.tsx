"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function createSchoolRequest(formData: FormData) {
  // 1. Vérifier la session de l'utilisateur
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  // 2. Récupérer les données du formulaire
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const type = String(formData.get("type") ?? "").trim();
  const language = String(formData.get("language") ?? "").trim();

  // 3. Vérifier les champs obligatoires
  if (!name || !city) {
    throw new Error("Le nom et la ville sont obligatoires.");
  }

  console.log("Données reçues :", {
    name,
    city,
    type,
    language,
    userId: session.user.id,
  });
  // 4. Enregistrer la demande
  await prisma.schoolCreationRequest.create({
    data: {
      name,
      city,
      type: type || null,
      language: language || null,
      requestedById: session.user.id,
    },
  });

  // 5. Rediriger après l'enregistrement
  redirect("/espaceEtablissement/nouvelle-demande?success=1");
}
