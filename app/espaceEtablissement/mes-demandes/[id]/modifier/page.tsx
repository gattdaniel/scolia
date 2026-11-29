import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resubmitSchoolRequest } from "./actions";

import NotificationToast from "./NotificationToast";

export default async function ModifierDemandePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  // 1. Vérifier la connexion
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  const { id } = await params;
  const query = await searchParams;
  const requestId = Number(id);

  if (!Number.isInteger(requestId) || requestId <= 0) {
    redirect("/espaceEtablissement/mes-demandes");
  }

  // 2. Récupérer uniquement une demande rejetée appartenant à l'utilisateur
  const demande = await prisma.schoolCreationRequest.findFirst({
    where: {
      id: requestId,
      requestedById: session.user.id,
      status: "REJECTED",
    },
  });

  if (!demande) {
    redirect("/espaceEtablissement/mes-demandes");
  }

  return (
    <main className="min-h-screen bg-[#F4F7FC] px-6 py-12">
      <NotificationToast />
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-[#102D63]">
          Modifier ma demande
        </h1>

        <p className="mt-3 text-slate-600">
          Corrigez les informations demandées par l'administration avant de
          soumettre à nouveau votre établissement.
        </p>

        {query.error === "required" && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            Le nom et la ville sont obligatoires.
          </p>
        )}

        {query.error === "type" && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            Le type d'établissement sélectionné est invalide.
          </p>
        )}

        {query.error === "language" && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            La langue sélectionnée est invalide.
          </p>
        )}

        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="font-semibold text-red-800">Motif du rejet précédent</p>
          <p className="mt-2 text-red-700">
            {demande.reviewNote || "Aucun motif communiqué."}
          </p>
        </div>

        <form
          action={resubmitSchoolRequest}
          className="mt-8 space-y-6 rounded-xl border bg-white p-6 shadow-sm"
        >
          <input type="hidden" name="requestId" value={demande.id} />

          <div>
            <label className="mb-2 block font-medium">
              Nom de l'établissement *
            </label>
            <input
              type="text"
              name="name"
              required
              defaultValue={demande.name}
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Ville *</label>
            <input
              type="text"
              name="city"
              required
              defaultValue={demande.city}
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Type d'établissement
            </label>
            <select
              name="type"
              defaultValue={demande.type ?? ""}
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            >
              <option value="">Sélectionner</option>
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Privé</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Langue d'enseignement
            </label>
            <select
              name="language"
              defaultValue={demande.language ?? ""}
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            >
              <option value="">Sélectionner</option>
              <option value="FR">Français</option>
              <option value="EN">Anglais</option>
              <option value="BILINGUAL">Bilingue</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#1764E8] px-5 py-3 font-semibold text-white"
          >
            Soumettre à nouveau
          </button>
        </form>
      </div>
    </main>
  );
}
