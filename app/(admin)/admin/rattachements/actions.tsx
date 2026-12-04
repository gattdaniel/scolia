"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { sendUserNotification } from "@/lib/notifications";

export type MembershipActionResult = {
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

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      isPlatformAdmin: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive || !user.isPlatformAdmin) {
    redirect("/");
  }

  return user;
}

export async function approveMembership(
  formData: FormData,
): Promise<MembershipActionResult> {
  const admin = await verifyAdmin();

  const membershipId = Number(formData.get("membershipId"));

  if (!Number.isInteger(membershipId) || membershipId <= 0) {
    return {
      success: false,
      message: "Identifiant de demande invalide.",
    };
  }

  try {
    const demande = await prisma.schoolMembership.findUnique({
      where: { id: membershipId },
      include: {
        school: true,
      },
    });

    if (!demande || demande.status !== "PENDING") {
      return {
        success: false,
        message: "Cette demande n'est plus disponible ou a déjà été traitée.",
      };
    }

    if (demande.school.status !== "VERIFIED") {
      return {
        success: false,
        message: "Cet établissement n'a pas encore été vérifié sur Scolia.",
      };
    }

    if (!demande.school.isActive) {
      return {
        success: false,
        message:
          "Cet établissement est actuellement suspendu. Réactivez-le avant d'accepter cette demande.",
      };
    }

    const result = await prisma.schoolMembership.updateMany({
      where: {
        id: membershipId,
        status: "PENDING",
      },
      data: {
        status: "VERIFIED",
        verifiedAt: new Date(),
        verifiedById: admin.id,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Cette demande vient d'être traitée ou n'est plus disponible.",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: demande.userId },
      select: {
        name: true,
        email: true,
      },
    });

    if (user?.email) {
      await sendUserNotification({
        to: user.email,
        subject: "Votre demande de rattachement a été acceptée",
        title: "Votre rattachement a été accepté !",
        message:
          "Votre demande de rattachement à cet établissement a été approuvée. Vous pouvez désormais accéder à votre espace établissement sur Scolia.",
        details: [
          `Établissement : ${demande.school.name}`,
          `Ville : ${demande.school.city}`,
        ],
      });
    }

    revalidatePath("/admin/rattachements");

    return {
      success: true,
      message: "La demande de rattachement a été acceptée avec succès.",
    };
  } catch (error) {
    console.error("Erreur approbation rattachement :", error);

    return {
      success: false,
      message:
        "Une erreur technique est survenue pendant l'approbation. Veuillez réessayer.",
    };
  }
}

export async function rejectMembership(
  formData: FormData,
): Promise<MembershipActionResult> {
  const admin = await verifyAdmin();

  const membershipId = Number(formData.get("membershipId"));
  const observation = String(formData.get("observation") || "").trim();

  if (!Number.isInteger(membershipId) || membershipId <= 0) {
    return {
      success: false,
      message: "Identifiant de demande invalide.",
    };
  }

  if (!observation) {
    return {
      success: false,
      message: "Une observation est nécessaire pour justifier le refus.",
    };
  }

  try {
    const demande = await prisma.schoolMembership.findUnique({
      where: { id: membershipId },
      include: {
        school: true,
      },
    });

    if (!demande || demande.status !== "PENDING") {
      return {
        success: false,
        message: "Cette demande n'est plus disponible ou a déjà été traitée.",
      };
    }

    const result = await prisma.schoolMembership.updateMany({
      where: {
        id: membershipId,
        status: "PENDING",
      },
      data: {
        status: "REJECTED",
        verificationNote: observation,
        verifiedById: admin.id,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "Cette demande n'est plus disponible ou a déjà été traitée.",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: demande.userId },
      select: {
        name: true,
        email: true,
      },
    });

    if (user?.email) {
      await sendUserNotification({
        to: user.email,
        subject: "Votre demande de rattachement a été refusée",
        title: "Votre demande de rattachement n'a pas été acceptée",
        message:
          "Après examen de votre demande de rattachement à cet établissement, nous ne pouvons malheureusement pas lui donner une suite favorable.",
        details: [
          `Établissement : ${demande.school.name}`,
          `Ville : ${demande.school.city}`,
          `Motif du refus : ${observation}`,
        ],
      });
    }

    revalidatePath("/admin/rattachements");

    return {
      success: true,
      message: "La demande de rattachement a été refusée.",
    };
  } catch (error) {
    console.error("Erreur rejet rattachement :", error);

    return {
      success: false,
      message:
        "Une erreur technique est survenue pendant le refus. Veuillez réessayer.",
    };
  }
}
