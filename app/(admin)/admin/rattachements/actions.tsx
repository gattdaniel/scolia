"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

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

  revalidatePath("/admin/rattachements");

  return {
    success: true,
    message: "La demande de rattachement a été acceptée avec succès.",
  };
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

  revalidatePath("/admin/rattachements");

  return {
    success: true,
    message: "La demande de rattachement a été refusée.",
  };
}
