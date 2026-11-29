"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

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
      isPlatformAdmin: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive || !user.isPlatformAdmin) {
    redirect("/");
  }
}

export async function suspendSchool(formData: FormData) {
  await verifyAdmin();

  const schoolId = Number(formData.get("schoolId"));

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    throw new Error("Identifiant d'établissement invalide.");
  }

  await prisma.school.update({
    where: { id: schoolId },
    data: { isActive: false },
  });

  revalidatePath("/admin/etablissements");
  revalidatePath(`/admin/etablissements/${schoolId}`);
}

export async function reactivateSchool(formData: FormData) {
  await verifyAdmin();

  const schoolId = Number(formData.get("schoolId"));

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    throw new Error("Identifiant d'établissement invalide.");
  }

  await prisma.school.update({
    where: { id: schoolId },
    data: { isActive: true },
  });

  revalidatePath("/admin/etablissements");
  revalidatePath(`/admin/etablissements/${schoolId}`);
}
