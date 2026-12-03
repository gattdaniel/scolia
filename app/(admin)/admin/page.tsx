import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminDashboardPage() {
  const [
    etablissementsActifs,
    demandesCreation,
    demandesRattachement,
    utilisateurs,
    etablissementsSuspendus,
  ] = await Promise.all([
    prisma.school.count({
      where: {
        status: "VERIFIED",
        isActive: true,
      },
    }),
    prisma.schoolCreationRequest.count({
      where: { status: "PENDING" },
    }),
    prisma.schoolMembership.count({
      where: { status: "PENDING" },
    }),
    prisma.user.count(),
    prisma.school.count({
      where: {
        status: "VERIFIED",
        isActive: false,
      },
    }),
  ]);

  const actionPrioritaire =
    demandesCreation > 0
      ? {
          href: "/admin/demandes",
          texte: "Examiner les créations",
        }
      : demandesRattachement > 0
        ? {
            href: "/admin/rattachements",
            texte: "Examiner les rattachements",
          }
        : {
            href: "/admin/etablissements",
            texte: "Consulter les établissements",
          };

  const statistiques = [
    {
      titre: "Établissements actifs",
      valeur: etablissementsActifs,
      description: "Établissements vérifiés et actifs sur Scolia",
      icone: "school",
      couleur: "bg-blue-50 text-brand",
    },
    {
      titre: "Créations en attente",
      valeur: demandesCreation,
      description: "Nouveaux établissements proposés",
      icone: "file-plus",
      couleur: "bg-amber-50 text-amber-600",
    },
    {
      titre: "Rattachements en attente",
      valeur: demandesRattachement,
      description: "Demandes des représentants",
      icone: "user-check",
      couleur: "bg-indigo-50 text-indigo-600",
    },
    {
      titre: "Utilisateurs inscrits",
      valeur: utilisateurs,
      description: "Comptes sur la plateforme",
      icone: "users",
      couleur: "bg-emerald-50 text-emerald-600",
    },
  ];

  const demandes = [
    {
      titre: "Demandes de création",
      description:
        "Vérifiez les nouveaux établissements proposés avant leur intégration sur Scolia.",
      nombre: demandesCreation,
      href: "/admin/demandes",
      icone: "school",
      couleur: "bg-blue-50 text-brand",
    },
    {
      titre: "Demandes de rattachement",
      description:
        "Examinez les demandes des représentants souhaitant rejoindre un établissement.",
      nombre: demandesRattachement,
      href: "/admin/rattachements",
      icone: "user-check",
      couleur: "bg-indigo-50 text-indigo-600",
    },
  ];

  return (
    <div className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[#EDF4FF] bg-[radial-gradient(ellipse_at_10%_5%,rgba(59,130,246,0.20),transparent_35%),radial-gradient(ellipse_at_90%_90%,rgba(99,102,241,0.12),transparent_35%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EAF1FF_100%)] px-4 pb-12 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section>
        <p className="text-sm font-semibold text-brand">
          Administration / Vue générale
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Tableau de bord
        </h1>

        <p className="mt-2 text-sm text-ink">
          Supervisez les établissements, les représentants et la fiabilité de la
          plateforme Scolia.
        </p>
      </section>

      {/* Bannière de bienvenue */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-brand to-brand-dark p-6 text-white shadow-lg sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <span className="inline-flex items-center rounded-full border border-white/20 bg-white/15 px-3 py-1 text-xs font-semibold text-white">
            ESPACE ADMINISTRATEUR
          </span>

          <h2 className="mt-4 text-2xl font-extrabold sm:text-3xl">
            Bienvenue dans votre espace de supervision
          </h2>

          <p className="mt-3 max-w-xl text-sm leading-6 text-blue-50">
            Supervisez les établissements, examinez les demandes des
            représentants et veillez à la sécurité de la plateforme.
          </p>

          <Link
            href={actionPrioritaire.href}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-brand shadow-md transition hover:bg-blue-50"
          >
            {actionPrioritaire.texte}
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />

        <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      </section>

      {/* Statistiques */}
      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              Vue d&apos;ensemble
            </h2>

            <p className="mt-1 text-sm text-ink">
              Les principaux indicateurs de votre plateforme.
            </p>
          </div>

          <span className="text-xs text-ink/70">
            Données actualisées à chaque chargement
          </span>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statistiques.map((stat) => (
            <article
              key={stat.titre}
              className="group rounded-2xl border border-blue-100/80 bg-white p-5 shadow-[0_5px_18px_rgba(16,45,99,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${stat.couleur}`}
                >
                  {stat.icone === "school" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-6 w-6"
                    >
                      <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-7h6v7" />
                    </svg>
                  )}

                  {stat.icone === "file-plus" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-6 w-6"
                    >
                      <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                      <path d="M13 2v7h7M12 12v6m-3-3h6" />
                    </svg>
                  )}

                  {stat.icone === "user-check" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-6 w-6"
                    >
                      <circle cx="9" cy="8" r="4" />
                      <path d="M3 21v-2a6 6 0 0 1 12 0v2m2-7 2 2 4-4" />
                    </svg>
                  )}

                  {stat.icone === "users" && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-6 w-6"
                    >
                      <path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                    </svg>
                  )}
                </span>

                <span className="h-2 w-2 rounded-full bg-emerald-400" />
              </div>

              <p className="mt-5 text-sm font-medium text-ink">{stat.titre}</p>

              <p className="mt-1 text-3xl font-extrabold tracking-tight text-navy">
                {stat.valeur.toLocaleString("fr-FR")}
              </p>

              <p className="mt-2 text-xs text-ink/70">{stat.description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Établissements suspendus */}
      {etablissementsSuspendus > 0 && (
        <section className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
          <div>
            <p className="font-semibold text-amber-800">
              Établissements suspendus
            </p>

            <p className="mt-1 text-sm text-amber-700">
              Certains établissements n&apos;ont actuellement plus accès à
              Scolia.
            </p>

            <p className="mt-2 text-lg font-extrabold text-amber-800">
              {etablissementsSuspendus.toLocaleString("fr-FR")}
            </p>
          </div>

          <Link
            href="/admin/etablissements?activation=SUSPENDU"
            className="shrink-0 text-sm font-bold text-amber-800 hover:underline"
          >
            Voir les établissements
          </Link>
        </section>
      )}

      {/* Gestion des demandes */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-extrabold text-navy">
            Gestion des demandes
          </h2>

          <p className="mt-1 text-sm text-ink">
            Les opérations qui nécessitent votre intervention.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          {demandes.map((demande) => (
            <article
              key={demande.href}
              className="rounded-2xl border border-blue-100/80 bg-white p-6 shadow-[0_5px_18px_rgba(16,45,99,0.05)] transition hover:shadow-lg"
            >
              <div className="flex items-start justify-between gap-4">
                <span
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${demande.couleur}`}
                >
                  {demande.icone === "school" ? (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-6 w-6"
                    >
                      <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-7h6v7" />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="h-6 w-6"
                    >
                      <circle cx="9" cy="8" r="4" />
                      <path d="M3 21v-2a6 6 0 0 1 12 0v2m2-7 2 2 4-4" />
                    </svg>
                  )}
                </span>

                <span className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                  {demande.nombre} en attente
                </span>
              </div>

              <h3 className="mt-5 font-bold text-navy">{demande.titre}</h3>

              <p className="mt-2 text-sm leading-6 text-ink">
                {demande.description}
              </p>

              <Link
                href={demande.href}
                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-brand transition hover:gap-3"
              >
                Accéder aux demandes
                <span aria-hidden="true">→</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
