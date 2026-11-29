
"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function updateCommercialMargin(marginRate: number) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Vous devez être connecté.",
      };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { isActive: true, isPlatformAdmin: true },
    });

    if (!user?.isActive || !user.isPlatformAdmin) {
      return {
        success: false,
        message: "Accès non autorisé.",
      };
    }

    if (
      typeof marginRate !== "number" ||
      !Number.isFinite(marginRate) ||
      marginRate < 0 ||
      marginRate > 100
    ) {
      return {
        success: false,
        message: "La marge doit être comprise entre 0 et 100 %.",
      };
    }

    await prisma.commercialSettings.upsert({
      where: { id: 1 },
      update: { defaultMarginRate: marginRate },
      create: {
        id: 1,
        defaultMarginRate: marginRate,
      },
    });

    revalidatePath("/admin/parametres-commerciaux");

    return {
      success: true,
      message: "La marge commerciale a été mise à jour.",
    };
  } catch {
    return {
      success: false,
      message: "Une erreur est survenue lors de l'enregistrement.",
    };
  }
}
