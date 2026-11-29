import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { resubmitMembershipRequest } from "./actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
};

export default async function ModifierRattachementPage({
  params,
  searchParams,
}: Props) {
  // 1. Vérifier la connexion
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  const { id } = await params;
  const query = await searchParams;
  const schoolId = Number(id);

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    redirect("/espace-etablissement/rejoindre");
  }

  // 2. Récupérer la demande refusée de cet utilisateur
  const demande = await prisma.schoolMembership.findUnique({
    where: {
      userId_schoolId: {
        userId: session.user.id,
        schoolId,
      },
    },
    include: {
      school: {
        select: {
          id: true,
          name: true,
          city: true,
        },
      },
    },
  });

  if (!demande || demande.status !== "REJECTED") {
    redirect(`/espace-etablissement/rejoindre/${schoolId}`);
  }

  return (
    <main className="min-h-screen bg-[#F4F7FC] px-6 py-12">
      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-[#102D63]">
          Modifier ma demande de rattachement
        </h1>

        <p className="mt-3 text-slate-600">
          Corrigez les informations de votre demande auprès de{" "}
          <strong>{demande.school.name}</strong>, à {demande.school.city}, avant
          de la soumettre à nouveau.
        </p>

        {query.error === "fonction" && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            Veuillez sélectionner une fonction valide.
          </p>
        )}

        {query.error === "telephone" && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            Veuillez saisir un numéro de téléphone professionnel valide.
          </p>
        )}

        {query.error === "message" && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            Votre message ne doit pas dépasser 500 caractères.
          </p>
        )}

        {query.error === "declaration" && (
          <p className="mt-5 rounded-lg bg-red-50 p-4 text-red-700">
            Veuillez confirmer votre déclaration avant de continuer.
          </p>
        )}

        <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">
          <p className="font-semibold text-red-800">Motif du refus précédent</p>
          <p className="mt-2 text-red-700">
            {demande.verificationNote || "Aucun motif communiqué."}
          </p>
        </div>

        <form
          action={resubmitMembershipRequest}
          className="mt-8 space-y-6 rounded-xl border bg-white p-6 shadow-sm"
        >
          <input type="hidden" name="schoolId" value={demande.schoolId} />

          <div>
            <label className="mb-2 block font-medium">
              Votre fonction dans l'établissement *
            </label>
            <select
              name="fonction"
              required
              defaultValue={demande.requestedPosition ?? ""}
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            >
              <option value="">Sélectionner votre fonction</option>
              <option value="Directeur">Directeur</option>
              <option value="Proviseur">Proviseur</option>
              <option value="Principal">Principal</option>
              <option value="Promoteur">Promoteur / propriétaire</option>
              <option value="Autre">Autre fonction</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Téléphone professionnel *
            </label>
            <input
              type="tel"
              name="telephone"
              required
              maxLength={20}
              defaultValue={demande.professionalPhone ?? ""}
              placeholder="+237 6XX XX XX XX"
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Message complémentaire
            </label>
            <textarea
              name="message"
              rows={4}
              maxLength={500}
              defaultValue={demande.requestMessage ?? ""}
              placeholder="Précisez votre lien avec cet établissement..."
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            />
          </div>

          <label className="flex items-start gap-3 rounded-lg bg-slate-50 p-4 text-sm">
            <input
              type="checkbox"
              name="declaration"
              required
              className="mt-1 h-4 w-4 accent-[#1764E8]"
            />
            <span>
              Je certifie que les informations fournies sont exactes et que je
              suis habilité à demander la gestion de cet établissement.
            </span>
          </label>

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
