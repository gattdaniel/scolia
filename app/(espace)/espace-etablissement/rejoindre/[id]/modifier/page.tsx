import Link from "next/link";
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

  const champ =
    "w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm text-[#193B79] outline-none transition placeholder:text-[#8290AA] focus:border-[#0352E6] focus:bg-white focus:ring-4 focus:ring-blue-100";

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F4F7FE]">
      {/* Arrière-plan Scolia */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background: [
              "radial-gradient(60% 55% at 78% 6%, #FFFFFF 0%, transparent 62%)",
              "radial-gradient(45% 45% at 6% 72%, #CFE2FD 0%, transparent 66%)",
              "radial-gradient(50% 40% at 40% 38%, #DDE9FC 0%, transparent 72%)",
              "linear-gradient(180deg, #E8EEFD 0%, #E3EDFD 60%, #F4F7FE 100%)",
            ].join(", "),
          }}
        />
        <span className="absolute left-[38%] top-[8%] h-28 w-28 rounded-full bg-white/70 blur-2xl" />
        <span className="absolute left-[54%] top-[18%] h-16 w-16 rounded-full bg-white/80 blur-xl" />
        <span className="absolute -bottom-10 -left-16 h-56 w-[40%] rounded-full bg-[#9CC9FD]/60 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6 sm:py-12">
        {/* Retour */}
        <Link
          href={`/espace-etablissement/rejoindre/${schoolId}`}
          className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-sm font-semibold text-[#0352E6] shadow-sm backdrop-blur transition hover:bg-white hover:shadow-md"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
            <path d="M20 12H9" />
          </svg>
          Retour à l&apos;établissement
        </Link>

        {/* En-tête */}
        <header className="rounded-3xl border border-white/80 bg-white/70 p-6 shadow-[0_8px_35px_rgba(39,83,150,0.06)] backdrop-blur-xl sm:p-8">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E2EEFE] text-[#0352E6]">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 20h9" />
                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
              </svg>
            </span>

            <div className="min-w-0">
              <p className="text-xs font-bold tracking-[0.12em] text-[#0352E6]">
                ESPACE ÉTABLISSEMENT
              </p>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#07124F] sm:text-3xl">
                Modifier ma demande de rattachement
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#64769A]">
                Corrigez les informations de votre demande auprès de{" "}
                <strong className="text-[#193B79]">
                  {demande.school.name}
                </strong>
                , à {demande.school.city}, avant de la soumettre à nouveau.
              </p>
            </div>
          </div>
        </header>

        {/* Erreurs de validation */}
        {query.error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-100 bg-red-50 p-4 shadow-sm"
          >
            <div className="flex items-start gap-3">
              <svg
                className="mt-0.5 h-5 w-5 shrink-0 text-red-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4M12 16h.01" />
              </svg>

              <div className="text-sm leading-relaxed text-red-700">
                {query.error === "fonction" &&
                  "Veuillez sélectionner une fonction valide."}
                {query.error === "telephone" &&
                  "Veuillez saisir un numéro de téléphone professionnel valide."}
                {query.error === "message" &&
                  "Votre message ne doit pas dépasser 500 caractères."}
                {query.error === "declaration" &&
                  "Veuillez confirmer votre déclaration avant de continuer."}
              </div>
            </div>
          </div>
        )}

        {/* Motif du refus */}
        <section className="rounded-2xl border border-red-200 bg-white/85 p-5 shadow-[0_5px_20px_rgba(127,29,29,0.05)] backdrop-blur sm:p-6">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="m15 9-6 6M9 9l6 6" />
              </svg>
            </span>

            <div>
              <h2 className="font-extrabold text-red-800">
                Motif du refus précédent
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-red-700">
                {demande.verificationNote || "Aucun motif communiqué."}
              </p>
            </div>
          </div>
        </section>

        {/* Formulaire */}
        <section className="rounded-3xl border border-white/90 bg-white/85 p-5 shadow-[0_8px_35px_rgba(39,83,150,0.07)] backdrop-blur-xl sm:p-8">
          <div className="mb-7">
            <p className="text-xs font-bold tracking-[0.12em] text-[#0352E6]">
              CORRECTION DE LA DEMANDE
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-[#07124F]">
              Vos informations
            </h2>
            <p className="mt-2 text-sm text-[#64769A]">
              Vérifiez vos informations et corrigez les éléments nécessaires
              avant de soumettre à nouveau votre demande.
            </p>
          </div>

          <form action={resubmitMembershipRequest} className="space-y-6">
            <input type="hidden" name="schoolId" value={demande.schoolId} />

            <div>
              <label
                htmlFor="fonction"
                className="mb-2 block text-sm font-bold text-[#193B79]"
              >
                Votre fonction dans l&apos;établissement *
              </label>
              <select
                id="fonction"
                name="fonction"
                required
                defaultValue={demande.requestedPosition ?? ""}
                className={champ}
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
              <label
                htmlFor="telephone"
                className="mb-2 block text-sm font-bold text-[#193B79]"
              >
                Téléphone professionnel *
              </label>
              <input
                id="telephone"
                type="tel"
                name="telephone"
                required
                maxLength={20}
                defaultValue={demande.professionalPhone ?? ""}
                placeholder="+237 6XX XX XX XX"
                className={champ}
              />
              <p className="mt-2 text-xs text-[#8290AA]">
                Indiquez un numéro auquel l&apos;administration pourra vous
                joindre pour vérifier votre demande.
              </p>
            </div>

            <div>
              <label
                htmlFor="message"
                className="mb-2 block text-sm font-bold text-[#193B79]"
              >
                Message complémentaire{" "}
                <span className="font-normal text-[#8290AA]">(facultatif)</span>
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                maxLength={500}
                defaultValue={demande.requestMessage ?? ""}
                placeholder="Précisez votre lien avec cet établissement..."
                className={`${champ} resize-y`}
              />
              <p className="mt-2 text-xs text-[#8290AA]">
                500 caractères maximum.
              </p>
            </div>

            <label className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-[#F4F8FF] p-4 text-sm leading-relaxed text-[#52658E]">
              <input
                type="checkbox"
                name="declaration"
                required
                className="mt-1 h-4 w-4 shrink-0 accent-[#0352E6]"
              />
              <span>
                Je certifie que les informations fournies sont exactes et que je
                suis habilité à demander la gestion de cet établissement.
              </span>
            </label>

            <div className="border-t border-blue-100 pt-5">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] active:scale-[0.99]"
              >
                Soumettre à nouveau
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
