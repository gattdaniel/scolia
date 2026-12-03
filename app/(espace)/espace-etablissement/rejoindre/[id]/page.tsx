import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demanderRattachement } from "./actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erreur?: string }>;
};

export default async function DetailEtablissement({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  const { erreur } = await searchParams;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const schoolId = Number(id);

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    notFound();
  }

  const etablissement = await prisma.school.findFirst({
    where: {
      id: schoolId,
      status: "VERIFIED",
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      city: true,
      type: true,
      language: true,
    },
  });

  if (!etablissement) {
    notFound();
  }

  const demande = await prisma.schoolMembership.findUnique({
    where: {
      userId_schoolId: {
        userId: session.user.id,
        schoolId,
      },
    },
  });

  const champ =
    "mt-1 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-3 text-sm text-[#193B79] outline-none transition placeholder:text-[#8290AA] focus:border-[#0352E6] focus:bg-white focus:ring-4 focus:ring-blue-100";

  return (
    <main className="relative isolate min-h-full overflow-hidden bg-[#F4F7FE]">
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

      <div className="relative mx-auto max-w-5xl space-y-6 px-4 py-7 sm:px-6 sm:py-9">
        {/* Navigation */}
        <Link
          href="/espace-etablissement/rejoindre"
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
          Retour aux résultats
        </Link>

        {/* Fiche établissement */}
        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/75 shadow-[0_8px_35px_rgba(39,83,150,0.07)] backdrop-blur-xl">
          <div className="bg-gradient-to-r from-[#0352E6] to-[#0242BD] p-6 text-white sm:p-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className="h-8 w-8"
                  aria-hidden="true"
                >
                  <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
                </svg>
              </span>

              <div className="min-w-0">
                <p className="text-xs font-bold tracking-[0.15em] text-blue-100">
                  FICHE ÉTABLISSEMENT
                </p>
                <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
                  {etablissement.name}
                </h1>
                <p className="mt-2 text-sm text-blue-100">
                  {etablissement.city}
                  {etablissement.type ? ` · ${etablissement.type}` : ""}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-8 p-5 sm:p-8">
            {/* Informations */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[#8290AA]">
                  Localisation
                </p>
                <p className="mt-2 font-bold text-[#193B79]">
                  {etablissement.city}
                </p>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[#8290AA]">
                  Type d&apos;établissement
                </p>
                <p className="mt-2 font-bold text-[#193B79]">
                  {etablissement.type || "Non renseigné"}
                </p>
              </div>

              {etablissement.language && (
                <div className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4 sm:col-span-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#8290AA]">
                    Langue d&apos;enseignement
                  </p>
                  <p className="mt-2 font-bold text-[#193B79]">
                    {etablissement.language}
                  </p>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <svg
                className="h-5 w-5 shrink-0 text-emerald-600"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m5 12 4 4L19 6" />
              </svg>
              <span className="text-sm font-semibold text-emerald-800">
                Établissement vérifié par Scolia
              </span>
            </div>

            <div className="border-t border-blue-100 pt-7">
              <div>
                <p className="text-xs font-bold tracking-[0.12em] text-[#0352E6]">
                  RATTACHEMENT
                </p>
                <h2 className="mt-1 text-xl font-extrabold text-[#07124F]">
                  Demander à gérer cet établissement
                </h2>
                <p className="mt-2 text-sm leading-6 text-[#64769A]">
                  Vous souhaitez devenir le directeur vérifié de cet
                  établissement sur Scolia ? Vous pouvez soumettre une demande
                  de rattachement.
                </p>
              </div>

              {/* Étapes de vérification */}
              <div className="mt-6 rounded-2xl border border-blue-100 bg-[#F4F8FF] p-5">
                <h3 className="text-sm font-extrabold text-[#102D63]">
                  Comment se déroule la vérification ?
                </h3>

                <ol className="mt-4 space-y-4">
                  {[
                    "Vous soumettez votre demande.",
                    "L'administration Scolia examine votre autorisation.",
                    "Vous recevez une décision après vérification.",
                  ].map((etape, index) => (
                    <li key={index} className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E2EEFE] text-xs font-extrabold text-[#0352E6]">
                        {index + 1}
                      </span>
                      <span className="pt-1 text-sm leading-relaxed text-[#52658E]">
                        {etape}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {erreur === "demande-refusee" && (
                <p className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-relaxed text-red-700">
                  Votre précédente demande a été refusée. Contactez
                  l&apos;administration Scolia pour connaître les modalités
                  d&apos;une nouvelle demande.
                </p>
              )}

              {demande?.status === "PENDING" && (
                <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v6l4 2" />
                  </svg>
                  <p className="text-sm font-medium leading-relaxed text-amber-800">
                    Votre demande de rattachement est déjà en attente de
                    vérification.
                  </p>
                </div>
              )}

              {demande?.status === "REJECTED" && (
                <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-5">
                  <p className="font-bold text-red-800">
                    Votre précédente demande a été refusée.
                  </p>

                  <p className="mt-2 text-sm leading-relaxed text-red-700">
                    Motif du refus :{" "}
                    {demande.verificationNote || "Aucun motif communiqué."}
                  </p>

                  <Link
                    href={`/espace-etablissement/rejoindre/${etablissement.id}/modifier`}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0242BD]"
                  >
                    Modifier et renvoyer ma demande
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>
              )}

              {demande?.status === "REJECTED" && (
                <div className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4">
                  <p className="font-semibold text-red-800">
                    Votre précédente demande a été refusée.
                  </p>
                  <p className="mt-2 text-sm text-red-700">
                    Contactez l&apos;administration Scolia pour connaître le
                    motif du refus et les possibilités de régularisation.
                  </p>
                </div>
              )}

              {!demande && (
                <>
                  {erreur && (
                    <p
                      role="alert"
                      className="mt-5 rounded-xl border border-red-100 bg-red-50 p-4 text-sm leading-relaxed text-red-700"
                    >
                      {erreur === "fonction" &&
                        "Veuillez sélectionner une fonction valide."}
                      {erreur === "telephone" &&
                        "Veuillez saisir un numéro de téléphone professionnel valide."}
                      {erreur === "message" &&
                        "Votre message ne doit pas dépasser 500 caractères."}
                      {erreur === "declaration" &&
                        "Veuillez confirmer votre déclaration avant de continuer."}
                      {erreur === "demande-refusee" &&
                        "Votre précédente demande a été refusée. Contactez l'administration Scolia."}
                    </p>
                  )}

                  <form
                    action={demanderRattachement}
                    className="mt-7 space-y-5"
                  >
                    <input
                      type="hidden"
                      name="schoolId"
                      value={etablissement.id}
                    />

                    <div>
                      <label
                        htmlFor="nom-complet"
                        className="block text-sm font-bold text-[#193B79]"
                      >
                        Nom complet
                      </label>
                      <input
                        id="nom-complet"
                        value={session.user.name}
                        readOnly
                        className="mt-1 w-full rounded-xl border border-blue-100 bg-slate-50 px-3 py-3 text-sm text-slate-600 outline-none"
                      />
                      <p className="mt-1 text-xs text-[#8290AA]">
                        Ce nom provient de votre compte Scolia.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="fonction"
                        className="block text-sm font-bold text-[#193B79]"
                      >
                        Votre fonction dans l&apos;établissement
                      </label>
                      <select
                        id="fonction"
                        name="fonction"
                        required
                        defaultValue=""
                        className={champ}
                      >
                        <option value="" disabled>
                          Sélectionner votre fonction
                        </option>
                        <option value="Directeur">Directeur</option>
                        <option value="Proviseur">Proviseur</option>
                        <option value="Principal">Principal</option>
                        <option value="Promoteur">
                          Promoteur / propriétaire
                        </option>
                        <option value="Autre">Autre fonction</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="telephone"
                        className="block text-sm font-bold text-[#193B79]"
                      >
                        Téléphone professionnel
                      </label>
                      <input
                        id="telephone"
                        name="telephone"
                        type="tel"
                        required
                        maxLength={20}
                        placeholder="Ex. : +237 6XX XX XX XX"
                        className={champ}
                      />
                      <p className="mt-1 text-xs text-[#8290AA]">
                        Ce numéro pourra être utilisé par l&apos;administration
                        pour vérifier votre demande.
                      </p>
                    </div>

                    <div>
                      <label
                        htmlFor="message"
                        className="block text-sm font-bold text-[#193B79]"
                      >
                        Message complémentaire{" "}
                        <span className="font-normal text-[#8290AA]">
                          (facultatif)
                        </span>
                      </label>
                      <textarea
                        id="message"
                        name="message"
                        rows={4}
                        maxLength={500}
                        placeholder="Présentez brièvement votre lien avec cet établissement..."
                        className={champ}
                      />
                      <p className="mt-1 text-xs text-[#8290AA]">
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
                        Je certifie que les informations fournies sont exactes
                        et que je suis habilité à demander la gestion de cet
                        établissement.
                      </span>
                    </label>

                    <button
                      type="submit"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] active:scale-[0.99] sm:w-auto"
                    >
                      Soumettre ma demande
                      <span aria-hidden="true">→</span>
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
