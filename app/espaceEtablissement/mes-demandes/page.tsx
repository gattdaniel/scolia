import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { requestSchoolMembership } from "./actions";

const statutConfig: Record<
  string,
  { label: string; className: string; description: string }
> = {
  PENDING: {
    label: "En attente",
    className: "border-amber-200 bg-amber-50 text-amber-700",
    description: "Votre demande attend son examen par l'administration Scolia.",
  },
  APPROVED: {
    label: "Approuvée",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
    description:
      "Votre établissement a été créé et ajouté au répertoire Scolia.",
  },
  REJECTED: {
    label: "Rejetée",
    className: "border-red-200 bg-red-50 text-red-700",
    description:
      "Votre demande nécessite des modifications avant un nouvel examen.",
  },
};

const rattachementMessages: Record<
  string,
  { message: string; className: string }
> = {
  created: {
    message:
      "Votre demande de rattachement a été envoyée. Elle sera examinée par l'administration Scolia.",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  resubmitted: {
    message:
      "Votre nouvelle demande de rattachement a été envoyée à l'administration Scolia.",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  pending: {
    message:
      "Une demande de rattachement pour cet établissement est déjà en attente de vérification.",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
  verified: {
    message: "Votre rattachement à cet établissement est déjà validé.",
    className: "border-emerald-200 bg-emerald-50 text-emerald-800",
  },
  "not-eligible": {
    message:
      "Cette demande ne permet pas actuellement de demander un rattachement. Vérifiez son état ou contactez l'administration.",
    className: "border-red-200 bg-red-50 text-red-800",
  },
  invalid: {
    message: "La demande sélectionnée est invalide.",
    className: "border-red-200 bg-red-50 text-red-800",
  },
  error: {
    message:
      "Une erreur technique est survenue. Veuillez réessayer ultérieurement.",
    className: "border-red-200 bg-red-50 text-red-800",
  },
};

export default async function MesDemandesPage({
  searchParams,
}: {
  searchParams: Promise<{ rattachement?: string }>;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const params = await searchParams;
  const notification = params.rattachement
    ? rattachementMessages[params.rattachement]
    : null;

  const demandes = await prisma.schoolCreationRequest.findMany({
    where: {
      requestedById: session.user.id,
    },
    orderBy: {
      requestedAt: "desc",
    },
  });

  // Récupérer les rattachements de l'utilisateur pour ses établissements
  const schoolIds = demandes
    .map((demande) => demande.schoolId)
    .filter((id): id is number => id !== null);

  const memberships = await prisma.schoolMembership.findMany({
    where: {
      userId: session.user.id,
      schoolId: {
        in: schoolIds,
      },
    },
    select: {
      schoolId: true,
      status: true,
      verificationNote: true,
    },
  });

  const membershipsBySchool = new Map(
    memberships.map((membership) => [membership.schoolId, membership]),
  );

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F4F7FE] px-4 py-10 sm:px-6 lg:py-14">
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

      <div className="mx-auto max-w-4xl">
        {/* En-tête */}
        <header className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/70 px-3 py-1.5 text-xs font-bold text-[#0352E6] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
            Suivi des propositions
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#07124F] sm:text-4xl">
            Mes demandes d&apos;établissements
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#64769A]">
            Retrouvez ici vos propositions d&apos;établissements et suivez leur
            état d&apos;avancement auprès de l&apos;administration Scolia.
          </p>

          <Link
            href="/espaceEtablissement/nouvelle-demande"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD]"
          >
            Proposer un établissement
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </Link>
        </header>

        {/* Notification */}
        {notification && (
          <div
            role="status"
            className={`mb-6 rounded-2xl border p-4 text-sm leading-6 ${notification.className}`}
          >
            {notification.message}
          </div>
        )}

        {/* Liste des demandes */}
        {demandes.length === 0 ? (
          <section className="rounded-3xl border border-white/90 bg-white/85 p-8 text-center shadow-[0_12px_45px_rgba(39,83,150,0.09)] backdrop-blur-xl sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0352E6]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-8 w-8"
                aria-hidden="true"
              >
                <path d="M8 6h13M8 12h13M8 18h13" />
                <path d="M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </div>

            <h2 className="mt-5 text-lg font-extrabold text-[#102D63]">
              Aucune demande pour le moment
            </h2>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#8290AA]">
              Vous n&apos;avez pas encore soumis de proposition
              d&apos;établissement. Vous pouvez commencer dès maintenant.
            </p>

            <Link
              href="/espaceEtablissement/nouvelle-demande"
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0242BD]"
            >
              Soumettre une demande
            </Link>
          </section>
        ) : (
          <div className="space-y-5">
            {demandes.map((demande) => {
              const statut = statutConfig[demande.status] ?? {
                label: demande.status,
                className: "border-blue-100 bg-blue-50 text-[#0352E6]",
                description: "Consultez l'état de votre demande.",
              };

              const membership = demande.schoolId
                ? membershipsBySchool.get(demande.schoolId)
                : null;

              return (
                <article
                  key={demande.id}
                  className="overflow-hidden rounded-3xl border border-white/90 bg-white/85 shadow-[0_12px_45px_rgba(39,83,150,0.09)] backdrop-blur-xl"
                >
                  <div className="h-1 bg-gradient-to-r from-[#0352E6] via-[#4B91F5] to-[#0352E6]" />

                  <div className="p-6 sm:p-8">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        <h2 className="text-xl font-extrabold text-[#102D63]">
                          {demande.name}
                        </h2>

                        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[#64769A]">
                          <span className="inline-flex items-center gap-2">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-4 w-4 text-[#0352E6]"
                              aria-hidden="true"
                            >
                              <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                              <circle cx="12" cy="10" r="2.5" />
                            </svg>
                            {demande.city}
                          </span>

                          <span>
                            Soumise le{" "}
                            {demande.requestedAt.toLocaleDateString("fr-FR")}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex w-fit items-center rounded-full border px-3 py-1.5 text-xs font-bold ${statut.className}`}
                      >
                        {statut.label}
                      </span>
                    </div>

                    <div className="mt-6 rounded-2xl border border-blue-50 bg-[#F8FAFF] p-4">
                      <p className="text-sm leading-6 text-[#64769A]">
                        {statut.description}
                      </p>
                    </div>

                    {/* Demande rejetée */}
                    {demande.status === "REJECTED" && (
                      <div className="mt-4 rounded-2xl border border-red-100 bg-red-50/80 p-5">
                        <p className="text-sm font-extrabold text-red-800">
                          Motif du rejet
                        </p>

                        <p className="mt-2 text-sm leading-6 text-red-700">
                          {demande.reviewNote || "Aucun motif communiqué."}
                        </p>

                        <Link
                          href={`/espaceEtablissement/mes-demandes/${demande.id}/modifier`}
                          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#0242BD]"
                        >
                          Modifier et renvoyer ma demande
                          <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                            aria-hidden="true"
                          >
                            <path d="M5 12h14M13 6l6 6-6 6" />
                          </svg>
                        </Link>
                      </div>
                    )}

                    {/* Étape de rattachement après approbation */}
                    {demande.status === "APPROVED" && (
                      <div className="mt-5 rounded-2xl border border-blue-100 bg-[#F4F8FF] p-5">
                        <div className="flex items-start gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-[#0352E6]">
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              className="h-5 w-5"
                              aria-hidden="true"
                            >
                              <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                              <circle cx="10" cy="7" r="4" />
                              <path d="M20 8v6M23 11h-6" />
                            </svg>
                          </div>

                          <div>
                            <h3 className="font-extrabold text-[#102D63]">
                              Prochaine étape : votre rattachement
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-[#64769A]">
                              L&apos;établissement est maintenant référencé sur
                              Scolia. Pour accéder à son espace de gestion, vous
                              devez demander votre rattachement en qualité de
                              directeur ou de personne habilitée.
                            </p>
                          </div>
                        </div>

                        {!demande.schoolId ? (
                          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                            L&apos;établissement associé à cette demande est
                            introuvable. Veuillez contacter
                            l&apos;administration Scolia.
                          </p>
                        ) : membership?.status === "VERIFIED" ? (
                          <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                            <p className="text-sm font-bold text-emerald-800">
                              Votre rattachement est validé.
                            </p>

                            <p className="mt-1 text-sm leading-6 text-emerald-700">
                              Vous êtes autorisé à accéder à l&apos;espace de
                              gestion de cet établissement.
                            </p>

                            <Link
                              href="/espace-etablissement"
                              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#0242BD]"
                            >
                              Accéder à mon espace établissement
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4"
                                aria-hidden="true"
                              >
                                <path d="M5 12h14M13 6l6 6-6 6" />
                              </svg>
                            </Link>
                          </div>
                        ) : membership?.status === "PENDING" ? (
                          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="text-sm font-bold text-amber-800">
                              Demande de rattachement en cours de vérification
                            </p>

                            <p className="mt-1 text-sm leading-6 text-amber-700">
                              Votre demande a bien été transmise. Un
                              administrateur Scolia vérifiera votre qualité de
                              directeur ou votre habilitation avant de vous
                              donner accès à l&apos;espace établissement.
                            </p>
                          </div>
                        ) : (
                          <>
                            {membership?.status === "REJECTED" && (
                              <div className="mt-4 rounded-xl border border-red-200 bg-red-50 p-4">
                                <p className="text-sm font-bold text-red-800">
                                  Votre précédente demande de rattachement a été
                                  refusée.
                                </p>

                                <p className="mt-1 text-sm leading-6 text-red-700">
                                  {membership.verificationNote ||
                                    "Aucune observation communiquée."}
                                </p>
                              </div>
                            )}

                            <div className="mt-5">
                              <p className="mb-3 text-xs leading-5 text-[#64769A]">
                                Après votre demande, l&apos;administration
                                pourra vous contacter, appeler
                                l&apos;établissement ou effectuer une visite
                                afin de confirmer votre fonction. Aucun
                                justificatif personnel n&apos;est exigé à cette
                                étape.
                              </p>

                              <form action={requestSchoolMembership}>
                                <input
                                  type="hidden"
                                  name="requestId"
                                  value={demande.id}
                                />

                                <button
                                  type="submit"
                                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] active:scale-[0.99] sm:w-auto"
                                >
                                  {membership?.status === "REJECTED"
                                    ? "Renvoyer ma demande de rattachement"
                                    : "Demander mon rattachement"}
                                  <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="h-4 w-4"
                                    aria-hidden="true"
                                  >
                                    <path d="M5 12h14M13 6l6 6-6 6" />
                                  </svg>
                                </button>
                              </form>
                            </div>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
