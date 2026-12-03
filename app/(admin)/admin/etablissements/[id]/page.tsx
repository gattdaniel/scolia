import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import SchoolStatusActions from "./SchoolStatusActions";

const statuts: Record<string, string> = {
  VERIFIED: "Vérifié",
  PENDING_VERIFICATION: "En attente de vérification",
  REJECTED: "Rejeté",
  DEMO: "Démonstration",
};

export default async function EtablissementDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const schoolId = Number(id);

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    notFound();
  }

  const etablissement = await prisma.school.findUnique({
    where: {
      id: schoolId,
    },
    include: {
      _count: {
        select: {
          memberships: {
            where: {
              role: "DIRECTOR",
              status: "VERIFIED",
            },
          },
          lists: {
            where: {
              status: "PUBLISHED",
            },
          },
        },
      },
    },
  });

  if (!etablissement) {
    notFound();
  }

  return (
    <main className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 py-8 sm:px-6 lg:px-8">
      {/* Navigation */}
      <section>
        <Link
          href="/admin/etablissements"
          className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-bold text-brand shadow-sm transition hover:border-brand hover:bg-blue-50"
        >
          <span aria-hidden="true">←</span>
          Retour aux établissements
        </Link>

        {/* En-tête */}
        <div className="mt-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-brand shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand" />
            Administration / Établissements / Détails
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                {etablissement.name}
              </h1>

              <p className="mt-2 text-sm leading-6 text-ink">
                Informations et situation de cet établissement sur Scolia.
              </p>
            </div>

            <span className="inline-flex items-center rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-brand shadow-sm">
              {statuts[etablissement.status] ?? etablissement.status}
            </span>
          </div>
        </div>
      </section>

      {/* Actions de supervision */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              Actions de supervision
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
              Gérez l&apos;accès de cet établissement à la plateforme Scolia.
              Une suspension ou une réactivation concerne uniquement son accès.
            </p>
          </div>

          <span
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${
              etablissement.isActive
                ? "border-green-100 bg-green-50 text-green-700"
                : "border-red-100 bg-red-50 text-red-700"
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                etablissement.isActive ? "bg-green-500" : "bg-red-500"
              }`}
            />
            {etablissement.isActive ? "Accès actif" : "Accès suspendu"}
          </span>
        </div>

        <div className="mt-6 border-t border-blue-50 pt-5">
          <SchoolStatusActions
            schoolId={etablissement.id}
            isActive={etablissement.isActive}
          />
        </div>
      </section>

      {/* Informations générales */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="border-b border-blue-50 pb-4">
          <h2 className="text-lg font-extrabold text-navy">
            Informations générales
          </h2>

          <p className="mt-1 text-sm text-ink">
            Informations principales sur l&apos;établissement enregistré.
          </p>
        </div>

        <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-sm font-medium text-ink">
              Nom de l&apos;établissement
            </p>
            <p className="mt-2 font-bold text-navy">{etablissement.name}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-ink">Ville</p>
            <p className="mt-2 font-bold text-navy">{etablissement.city}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-ink">
              Type d&apos;établissement
            </p>
            <p className="mt-2 font-bold text-navy">{etablissement.type}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-ink">Langue</p>
            <p className="mt-2 font-bold text-navy">{etablissement.language}</p>
          </div>

          <div>
            <p className="text-sm font-medium text-ink">
              Date d&apos;enregistrement
            </p>
            <p className="mt-2 font-bold text-navy">
              {new Date(etablissement.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>

          <div>
            <p className="text-sm font-medium text-ink">
              Disponibilité sur Scolia
            </p>
            <p className="mt-2 font-bold text-navy">
              {etablissement.isActive ? "Actif" : "Désactivé"}
            </p>
          </div>
        </div>
      </section>

      {/* Activité sur Scolia */}
      <section>
        <div className="mb-5">
          <h2 className="text-lg font-extrabold text-navy">
            Activité sur Scolia
          </h2>

          <p className="mt-1 text-sm text-ink">
            Quelques indicateurs concernant cet établissement.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <article className="relative overflow-hidden rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-blue-50 blur-2xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">
                  Directeurs rattachés et vérifiés
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg">
                  👤
                </span>
              </div>

              <p className="mt-4 text-3xl font-extrabold tracking-tight text-navy">
                {etablissement._count.memberships}
              </p>

              <p className="mt-1 text-xs text-ink">
                Directeurs actifs et vérifiés
              </p>
            </div>
          </article>

          <article className="relative overflow-hidden rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <div className="absolute right-0 top-0 h-24 w-24 rounded-full bg-blue-50 blur-2xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">
                  Listes publiées
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg">
                  📋
                </span>
              </div>

              <p className="mt-4 text-3xl font-extrabold tracking-tight text-navy">
                {etablissement._count.lists}
              </p>

              <p className="mt-1 text-xs text-ink">
                Listes accessibles aux parents
              </p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
