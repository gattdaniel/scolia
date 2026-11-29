"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function demanderRattachement(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  const schoolId = Number(formData.get("schoolId"));
  const fonction = String(formData.get("fonction") ?? "").trim();
  const telephone = String(formData.get("telephone") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const declaration = formData.get("declaration");

  const url = `/espace-etablissement/rejoindre/${schoolId}`;

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    redirect("/espace-etablissement/rejoindre");
  }

  const fonctionsAutorisees = [
    "Directeur",
    "Proviseur",
    "Principal",
    "Promoteur",
    "Autre",
  ];

  if (!fonctionsAutorisees.includes(fonction)) {
    redirect(`${url}?erreur=fonction`);
  }

  const nombreChiffres = telephone.replace(/\D/g, "").length;

  if (
    !/^[+()\d\s.-]+$/.test(telephone) ||
    nombreChiffres < 8 ||
    nombreChiffres > 15
  ) {
    redirect(`${url}?erreur=telephone`);
  }

  if (message.length > 500) {
    redirect(`${url}?erreur=message`);
  }

  if (declaration !== "on") {
    redirect(`${url}?erreur=declaration`);
  }

  const school = await prisma.school.findFirst({
    where: {
      id: schoolId,
      status: "VERIFIED",
      isActive: true,
    },
    select: { id: true },
  });

  if (!school) {
    redirect("/espace-etablissement/rejoindre");
  }

  const existingRequest = await prisma.schoolMembership.findUnique({
    where: {
      userId_schoolId: {
        userId: session.user.id,
        schoolId,
      },
    },
  });

  if (existingRequest?.status === "PENDING") {
    redirect("/espace-etablissement/en-attente");
  }

  if (existingRequest?.status === "VERIFIED") {
    redirect("/espace-etablissement");
  }

  if (existingRequest?.status === "REJECTED") {
    redirect(`${url}?erreur=demande-refusee`);
  }

  await prisma.schoolMembership.create({
    data: {
      userId: session.user.id,
      schoolId,
      role: "DIRECTOR",
      status: "PENDING",
      requestedPosition: fonction,
      professionalPhone: telephone,
      requestMessage: message || null,
    },
  });

  redirect("/espace-etablissement/en-attente");
}
