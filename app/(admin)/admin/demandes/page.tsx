import Link from "next/link";
import { prisma } from "@/lib/prisma";
import SchoolRequestActions from "./SchoolRequestActions";

type Props = {
  searchParams: Promise<{
    recherche?: string;
    statut?: string;
  }>;
};

const statuts = [
  { value: "ALL", label: "Toutes les demandes" },
  { value: "PENDING", label: "En attente" },
  { value: "APPROVED", label: "Approuvées" },
  { value: "REJECTED", label: "Rejetées" },
];

const statutLabels: Record<string, string> = {
  PENDING: "En attente",
  APPROVED: "Approuvée",
  REJECTED: "Rejetée",
};

export default async function DemandesPage({ searchParams }: Props) {
  const params = await searchParams;

  const recherche = params.recherche?.trim() ?? "";
  const statut = statuts.some((item) => item.value === params.statut)
    ? params.statut!
    : "ALL";

  const [total, enAttente, approuvees, rejetees, demandes] = await Promise.all([
    prisma.schoolCreationRequest.count(),

    prisma.schoolCreationRequest.count({
      where: { status: "PENDING" },
    }),

    prisma.schoolCreationRequest.count({
      where: { status: "APPROVED" },
    }),

    prisma.schoolCreationRequest.count({
      where: { status: "REJECTED" },
    }),

    prisma.schoolCreationRequest.findMany({
      where: {
        AND: [
          recherche
            ? {
                OR: [
                  {
                    name: {
                      contains: recherche,
                      mode: "insensitive",
                    },
                  },
                  {
                    city: {
                      contains: recherche,
                      mode: "insensitive",
                    },
                  },
                ],
              }
            : {},

          statut !== "ALL"
            ? { status: statut as "PENDING" | "APPROVED" | "REJECTED" }
            : {},
        ],
      },

      include: {
        requestedBy: {
          select: {
            name: true,
            email: true,
          },
        },
      },

      orderBy: {
        requestedAt: "desc",
      },
    }),
  ]);

  return (
    <main className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[#EDF4FF] bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-r from-brand to-brand-dark p-6 text-white shadow-[0_12px_35px_rgba(3,82,230,0.18)] sm:p-8">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-50">
            <span className="h-2 w-2 rounded-full bg-blue-200" />
            SUPERVISION DE LA PLATEFORME
          </div>

          <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
            Demandes d&apos;établissements
          </h1>

          <p className="mt-3 text-sm leading-6 text-blue-50 sm:text-base">
            Examinez les propositions de création, vérifiez l&apos;existence des
            établissements et décidez de leur intégration sur Scolia.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-blue-100">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-4 w-4"
              >
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
              {total} demande(s) enregistrée(s)
            </span>
          </div>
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
              Suivez l&apos;évolution des propositions d&apos;établissements.
            </p>
          </div>

          <span className="text-xs text-ink/70">
            Données actualisées à chaque chargement
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total des demandes"
            value={total}
            icon="file-text"
            color="blue"
          />

          <StatCard
            label="En attente"
            value={enAttente}
            icon="clock"
            color="amber"
          />

          <StatCard
            label="Approuvées"
            value={approuvees}
            icon="check-circle"
            color="green"
          />

          <StatCard
            label="Rejetées"
            value={rejetees}
            icon="x-circle"
            color="red"
          />
        </div>
      </section>

      {/* Recherche et filtres */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_10px_30px_rgba(30,64,175,0.06)] sm:p-6">
        <div className="mb-5 flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="h-5 w-5"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </div>

          <div>
            <h2 className="font-extrabold text-navy">Rechercher une demande</h2>

            <p className="mt-1 text-sm text-ink">
              Retrouvez un établissement par son nom, sa ville ou son statut.
            </p>
          </div>
        </div>

        <form className="flex flex-col gap-3 md:flex-row">
          <div className="relative min-w-0 flex-1">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/50"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              type="search"
              name="recherche"
              defaultValue={recherche}
              placeholder="Nom de l'établissement ou ville..."
              className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] py-3 pl-11 pr-4 text-sm text-navy outline-none transition placeholder:text-ink/50 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10"
            />
          </div>

          <select
            name="statut"
            defaultValue={statut}
            className="rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm text-navy outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10"
          >
            {statuts.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-dark px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-4 w-4"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            Rechercher
          </button>

          <Link
            href="/admin/demandes"
            className="inline-flex items-center justify-center rounded-xl border border-blue-100 bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-brand hover:bg-blue-50 hover:text-brand"
          >
            Réinitialiser
          </Link>
        </form>
      </section>

      {/* Liste des demandes */}
      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              Liste des demandes
            </h2>

            <p className="mt-1 text-sm text-ink">
              {demandes.length} résultat(s) trouvé(s)
            </p>
          </div>

          {statut !== "ALL" && (
            <span className="rounded-full border border-blue-100 bg-white px-3 py-1.5 text-xs font-semibold text-brand shadow-sm">
              Filtre : {statutLabels[statut]}
            </span>
          )}
        </div>

        {demandes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-brand">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                className="h-7 w-7"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </div>

            <h3 className="mt-4 font-bold text-navy">Aucune demande trouvée</h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink">
              Aucune demande ne correspond à tes critères de recherche. Essaie
              de modifier les filtres ou de réinitialiser la recherche.
            </p>

            <Link
              href="/admin/demandes"
              className="mt-5 inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-brand to-brand-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:shadow-md"
            >
              Afficher toutes les demandes
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            {demandes.map((demande) => (
              <article
                key={demande.id}
                className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_8px_24px_rgba(30,64,175,0.05)] transition duration-200 hover:-translate-y-0.5 hover:shadow-lg"
              >
                {/* En-tête de la demande */}
                <div className="flex flex-col justify-between gap-4 border-b border-blue-50 bg-gradient-to-r from-white to-[#F8FAFF] p-5 sm:flex-row sm:items-start sm:p-6">
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-6 w-6"
                      >
                        <path d="m3 10 9-7 9 7M5 9v11h14V9M9 20v-7h6v7" />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-extrabold text-navy">
                          {demande.name}
                        </h3>

                        <StatusBadge status={demande.status} />
                      </div>

                      <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink">
                        <span>{demande.city}</span>
                        <span className="text-ink/40">·</span>
                        <span>{demande.type ?? "Type non précisé"}</span>
                        <span className="text-ink/40">·</span>
                        <span>{demande.language ?? "Langue non précisée"}</span>
                      </p>
                    </div>
                  </div>

                  <span className="w-fit shrink-0 rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs font-semibold text-ink">
                    Référence #{demande.id}
                  </span>
                </div>

                {/* Informations du demandeur */}
                <div className="mx-5 mt-5 grid grid-cols-1 gap-5 rounded-xl border border-blue-50 bg-[#F8FAFF] p-4 sm:mx-6 sm:grid-cols-2 sm:p-5">
                  <InfoItem
                    label="Demandeur"
                    value={demande.requestedBy.name}
                  />

                  <InfoItem
                    label="Adresse e-mail"
                    value={demande.requestedBy.email}
                  />

                  <InfoItem
                    label="Date de soumission"
                    value={formatDate(demande.requestedAt)}
                  />

                  {demande.reviewedAt && (
                    <InfoItem
                      label="Date de traitement"
                      value={formatDate(demande.reviewedAt)}
                    />
                  )}
                </div>

                {/* Motif du rejet */}
                {demande.status === "REJECTED" && demande.reviewNote && (
                  <div className="mx-5 mt-4 rounded-xl border border-red-100 bg-red-50 p-4 sm:mx-6">
                    <div className="flex items-center gap-2">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-5 w-5 text-red-700"
                      >
                        <circle cx="12" cy="12" r="9" />
                        <path d="m15 9-6 6m0-6 6 6" />
                      </svg>

                      <p className="text-sm font-bold text-red-800">
                        Motif du rejet
                      </p>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-red-700">
                      {demande.reviewNote}
                    </p>
                  </div>
                )}

                {/* Message après approbation */}
                {demande.status === "APPROVED" && (
                  <div className="mx-5 mt-4 flex items-start gap-3 rounded-xl border border-emerald-100 bg-emerald-50 p-4 sm:mx-6">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                    >
                      <circle cx="12" cy="12" r="9" />
                      <path d="m8 12 3 3 5-6" />
                    </svg>

                    <p className="text-sm leading-6 text-emerald-800">
                      Cet établissement a été enregistré sur Scolia. La
                      vérification du rattachement de son représentant reste
                      indépendante.
                    </p>
                  </div>
                )}

                {/* Actions */}
                {demande.status === "PENDING" && (
                  <div className="mt-5 border-t border-blue-50 px-5 py-4 sm:px-6">
                    <SchoolRequestActions requestId={demande.id} />
                  </div>
                )}

                {demande.status !== "PENDING" && <div className="h-4" />}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

/* Carte statistique */
function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: string;
  color: "blue" | "amber" | "green" | "red";
}) {
  const colors = {
    blue: "bg-blue-50 text-brand",
    amber: "bg-amber-50 text-amber-600",
    green: "bg-emerald-50 text-emerald-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <article className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_8px_24px_rgba(30,64,175,0.05)] transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-ink">{label}</p>

        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${colors[color]}`}
        >
          <StatIcon name={icon} />
        </span>
      </div>

      <p className="mt-5 text-3xl font-extrabold tracking-tight text-navy">
        {value.toLocaleString("fr-FR")}
      </p>

      <p className="mt-1 text-xs text-ink/60">
        {label === "Total des demandes"
          ? "Toutes les propositions enregistrées"
          : `${label} sur la plateforme`}
      </p>
    </article>
  );
}

/* Icônes des statistiques */
function StatIcon({ name }: { name: string }) {
  const commonProps = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5",
  };

  if (name === "file-text") {
    return (
      <svg {...commonProps}>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h8" />
      </svg>
    );
  }

  if (name === "clock") {
    return (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
    );
  }

  if (name === "check-circle") {
    return (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="m8 12 3 3 5-6" />
      </svg>
    );
  }

  if (name === "x-circle") {
    return (
      <svg {...commonProps}>
        <circle cx="12" cy="12" r="9" />
        <path d="m15 9-6 6m0-6 6 6" />
      </svg>
    );
  }

  return null;
}

/* Informations complémentaires */
function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-bold uppercase tracking-wider text-ink/50">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-navy">
        {value}
      </p>
    </div>
  );
}

/* Formatage des dates */
function formatDate(date: Date) {
  return new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

/* Badge de statut */
function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-amber-50 text-amber-700 border-amber-200",
    APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
    REJECTED: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
        styles[status] ?? "border-blue-100 bg-[#F8FAFF] text-ink"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {statutLabels[status] ?? status}
    </span>
  );
}
