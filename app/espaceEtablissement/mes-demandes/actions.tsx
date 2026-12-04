"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendAdminNotification } from "@/lib/notifications";

export async function requestSchoolMembership(formData: FormData) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const requestId = Number(formData.get("requestId"));

  if (!Number.isInteger(requestId) || requestId <= 0) {
    redirect("/espaceEtablissement/mes-demandes?rattachement=invalid");
  }

  let result:
    | "CREATED"
    | "ALREADY_PENDING"
    | "ALREADY_VERIFIED"
    | "RESUBMITTED"
    | "NOT_ELIGIBLE"
    | "ERROR" = "ERROR";

  let schoolName = "";
  let schoolCity = "";

  try {
    result = await prisma.$transaction(async (tx) => {
      const creationRequest = await tx.schoolCreationRequest.findFirst({
        where: {
          id: requestId,
          requestedById: session.user.id,
          status: "APPROVED",
          schoolId: { not: null },
        },
        include: { school: true },
      });

      if (!creationRequest?.school) return "NOT_ELIGIBLE";

      const school = creationRequest.school;

      if (school.status !== "VERIFIED" || !school.isActive) {
        return "NOT_ELIGIBLE";
      }

      schoolName = school.name;
      schoolCity = school.city;

      const existingMembership = await tx.schoolMembership.findUnique({
        where: {
          userId_schoolId: {
            userId: session.user.id,
            schoolId: school.id,
          },
        },
      });

      if (existingMembership?.status === "VERIFIED") {
        return "ALREADY_VERIFIED";
      }

      if (existingMembership?.status === "PENDING") {
        return "ALREADY_PENDING";
      }

      if (existingMembership?.status === "REJECTED") {
        const updated = await tx.schoolMembership.updateMany({
          where: {
            id: existingMembership.id,
            status: "REJECTED",
          },
          data: {
            status: "PENDING",
            role: "DIRECTOR",
            requestedAt: new Date(),
            verifiedAt: null,
            verifiedById: null,
            verificationNote: null,
            requestedPosition: "Directeur ou personne habilitée",
            requestMessage:
              "Je sollicite mon rattachement à cet établissement afin de pouvoir le gérer sur Scolia. Ma qualité de directeur ou mon habilitation pourra être vérifiée par l'administration Scolia.",
          },
        });

        return updated.count > 0 ? "RESUBMITTED" : "ALREADY_PENDING";
      }

      await tx.schoolMembership.create({
        data: {
          userId: session.user.id,
          schoolId: school.id,
          role: "DIRECTOR",
          status: "PENDING",
          requestedPosition: "Directeur ou personne habilitée",
          requestMessage:
            "Je sollicite mon rattachement à cet établissement afin de pouvoir le gérer sur Scolia. Ma qualité de directeur ou mon habilitation pourra être vérifiée par l'administration Scolia.",
        },
      });

      return "CREATED";
    });
  } catch (error) {
    console.error("Erreur demande de rattachement :", error);
    result = "ERROR";
  }

  if (result === "CREATED" || result === "RESUBMITTED") {
    await sendAdminNotification({
      subject: "Nouvelle demande de rattachement",
      title: "Demande de rattachement à examiner",
      message:
        "Un utilisateur souhaite être rattaché à un établissement sur Scolia.",
      details: [
        `Établissement : ${schoolName}`,
        `Ville : ${schoolCity}`,
        `Demandeur : ${session.user.name}`,
        `E-mail : ${session.user.email}`,
        `Type : ${result === "CREATED" ? "Première demande" : "Nouvelle soumission après rejet"}`,
      ],
    });
  }

  revalidatePath("/espaceEtablissement/mes-demandes");
  revalidatePath("/admin/rattachements");

  switch (result) {
    case "CREATED":
      redirect("/espaceEtablissement/mes-demandes?rattachement=created");
    case "RESUBMITTED":
      redirect("/espaceEtablissement/mes-demandes?rattachement=resubmitted");
    case "ALREADY_PENDING":
      redirect("/espaceEtablissement/mes-demandes?rattachement=pending");
    case "ALREADY_VERIFIED":
      redirect("/espaceEtablissement/mes-demandes?rattachement=verified");
    case "NOT_ELIGIBLE":
      redirect("/espaceEtablissement/mes-demandes?rattachement=not-eligible");
    default:
      redirect("/espaceEtablissement/mes-demandes?rattachement=error");
  }
}
