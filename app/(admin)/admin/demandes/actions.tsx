"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendUserNotification } from "@/lib/notifications";

export type SchoolRequestActionResult = {
  success: boolean;
  message: string;
};

async function verifyAdmin() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const admin = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      isPlatformAdmin: true,
      isActive: true,
    },
  });

  if (!admin || !admin.isActive || !admin.isPlatformAdmin) {
    redirect("/");
  }

  return admin;
}

export async function approveSchoolRequest(
  formData: FormData,
): Promise<SchoolRequestActionResult> {
  const admin = await verifyAdmin();

  const requestId = Number(formData.get("requestId"));

  if (!Number.isInteger(requestId) || requestId <= 0) {
    return {
      success: false,
      message: "Identifiant de demande invalide.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const request = await tx.schoolCreationRequest.findUnique({
        where: { id: requestId },
      });

      if (!request || request.status !== "PENDING") {
        return {
          success: false,
          message: "Cette demande n'est plus disponible ou a déjà été traitée.",
        };
      }

      const updated = await tx.schoolCreationRequest.updateMany({
        where: {
          id: requestId,
          status: "PENDING",
        },
        data: {
          status: "APPROVED",
          reviewedAt: new Date(),
          reviewedById: admin.id,
        },
      });

      if (updated.count === 0) {
        return {
          success: false,
          message:
            "Cette demande vient d'être traitée par un autre administrateur.",
        };
      }

      const school = await tx.school.create({
        data: {
          name: request.name,
          city: request.city,
          type: request.type,
          language: request.language,
          status: "VERIFIED",
          reviewedAt: new Date(),
          reviewedById: admin.id,
        },
      });

      await tx.schoolCreationRequest.update({
        where: { id: requestId },
        data: {
          schoolId: school.id,
        },
      });

      return {
        success: true,
        message:
          "L'établissement a été créé et sa demande a été approuvée avec succès.",
      };
    });

    if (result.success) {
      // Récupérer les informations du demandeur
      const request = await prisma.schoolCreationRequest.findUnique({
        where: { id: requestId },
      });

      if (request) {
        const user = await prisma.user.findUnique({
          where: { id: request.requestedById },
          select: {
            name: true,
            email: true,
          },
        });

        if (user?.email) {
          await sendUserNotification({
            to: user.email,
            subject: "Votre demande de création a été approuvée",
            title: "Votre établissement a été approuvé !",
            message:
              "Bonne nouvelle ! Votre demande de création d'établissement sur Scolia a été acceptée. Vous pouvez maintenant effectuer une demande de rattachement pour accéder à votre espace établissement.",
            details: [
              `Établissement : ${request.name}`,
              `Ville : ${request.city}`,
            ],
          });
        }
      }

      revalidatePath("/admin/demandes");
      revalidatePath("/admin/etablissements");
      revalidatePath("/admin");
    }

    return result;
  } catch (error) {
    console.error("Erreur approbation établissement :", error);

    return {
      success: false,
      message:
        "Une erreur technique est survenue pendant l'approbation. Veuillez réessayer.",
    };
  }
}

export async function rejectSchoolRequest(
  formData: FormData,
): Promise<SchoolRequestActionResult> {
  const admin = await verifyAdmin();

  const requestId = Number(formData.get("requestId"));
  const reviewNote = String(formData.get("reviewNote") ?? "").trim();

  if (!Number.isInteger(requestId) || requestId <= 0) {
    return {
      success: false,
      message: "Identifiant de demande invalide.",
    };
  }

  if (!reviewNote) {
    return {
      success: false,
      message: "Une observation est nécessaire pour justifier le refus.",
    };
  }

  try {
    const request = await prisma.schoolCreationRequest.findUnique({
      where: { id: requestId },
    });

    if (!request || request.status !== "PENDING") {
      return {
        success: false,
        message: "Cette demande n'est plus disponible ou a déjà été traitée.",
      };
    }

    const result = await prisma.schoolCreationRequest.updateMany({
      where: {
        id: requestId,
        status: "PENDING",
      },
      data: {
        status: "REJECTED",
        reviewedAt: new Date(),
        reviewedById: admin.id,
        reviewNote,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Cette demande n'est plus disponible ou a déjà été traitée.",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: request.requestedById },
      select: {
        name: true,
        email: true,
      },
    });

    if (user?.email) {
      await sendUserNotification({
        to: user.email,
        subject: "Votre demande de création a été refusée",
        title: "Votre demande de création n'a pas été acceptée",
        message:
          "Après examen de votre demande de création d'établissement sur Scolia, nous ne pouvons malheureusement pas lui donner une suite favorable.",
        details: [
          `Établissement : ${request.name}`,
          `Ville : ${request.city}`,
          `Motif du refus : ${reviewNote}`,
        ],
      });
    }

    revalidatePath("/admin/demandes");

    return {
      success: true,
      message: "La demande de création d'établissement a été refusée.",
    };
  } catch (error) {
    console.error("Erreur rejet établissement :", error);

    return {
      success: false,
      message:
        "Une erreur technique est survenue pendant le refus. Veuillez réessayer.",
    };
  }
}
