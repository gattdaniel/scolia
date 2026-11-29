"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function resubmitSchoolRequest(formData: FormData) {
  // 1. Vérifier la session
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  // 2. Récupérer les données du formulaire
  const requestId = Number(formData.get("requestId"));
  const name = String(formData.get("name") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const type = String(formData.get("type") ?? "").trim();
  const language = String(formData.get("language") ?? "").trim();

  if (!Number.isInteger(requestId) || requestId <= 0) {
    redirect("/espaceEtablissement/mes-demandes?error=invalid");
  }

  if (!name || !city) {
    redirect(
      `/espaceEtablissement/mes-demandes/${requestId}/modifier?error=required`,
    );
  }

  // 3. Vérifier les valeurs autorisées
  if (type && !["PUBLIC", "PRIVATE"].includes(type)) {
    redirect(
      `/espaceEtablissement/mes-demandes/${requestId}/modifier?error=type`,
    );
  }

  if (language && !["FR", "EN", "BILINGUAL"].includes(language)) {
    redirect(
      `/espaceEtablissement/mes-demandes/${requestId}/modifier?error=language`,
    );
  }

  // 4. Modifier uniquement une demande rejetée appartenant à l'utilisateur
  const result = await prisma.schoolCreationRequest.updateMany({
    where: {
      id: requestId,
      requestedById: session.user.id,
      status: "REJECTED",
    },
    data: {
      name,
      city,
      type: type || null,
      language: language || null,
      status: "PENDING",
      requestedAt: new Date(),
      reviewNote: null,
      reviewedAt: null,
      reviewedById: null,
    },
  });

  if (result.count === 0) {
    redirect("/espaceEtablissement/mes-demandes?error=not-editable");
  }

  // 5. Actualiser les pages concernées
  revalidatePath("/espaceEtablissement/mes-demandes");
  revalidatePath("/admin/demandes");

  redirect("/espaceEtablissement/mes-demandes?success=resubmitted");
}
