import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { reactivateSchool, suspendSchool } from "./actions";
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
    <div className="mx-auto max-w-7xl space-y-8 pb-12">
      {/* Navigation */}
      <Link
        href="/admin/etablissements"
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-dark"
      >
        ← Retour aux établissements
      </Link>

      {/* En-tête */}
      <section>
        <p className="text-sm font-semibold text-brand">
          Administration / Établissements / Détails
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy sm:text-3xl">
              {etablissement.name}
            </h1>

            <p className="mt-2 text-sm text-ink">
              Informations et situation de cet établissement sur Scolia.
            </p>
          </div>

          <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-semibold text-brand">
            {statuts[etablissement.status] ?? etablissement.status}
          </span>
        </div>
      </section>

      {/* Informations générales */}
      <section className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-navy">Informations générales</h2>
        {/* Actions de supervision */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-navy">
            Actions de supervision
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Ces actions concernent uniquement l&apos;accès de cet établissement
            à Scolia.
          </p>

          <div className="mt-5">
            <SchoolStatusActions
              schoolId={etablissement.id}
              isActive={etablissement.isActive}
            />
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <p className="text-sm text-ink">Nom de l&apos;établissement</p>
            <p className="mt-1 font-semibold text-navy">{etablissement.name}</p>
          </div>

          <div>
            <p className="text-sm text-ink">Ville</p>
            <p className="mt-1 font-semibold text-navy">{etablissement.city}</p>
          </div>

          <div>
            <p className="text-sm text-ink">Type d&apos;établissement</p>
            <p className="mt-1 font-semibold text-navy">{etablissement.type}</p>
          </div>

          <div>
            <p className="text-sm text-ink">Langue</p>
            <p className="mt-1 font-semibold text-navy">
              {etablissement.language}
            </p>
          </div>

          <div>
            <p className="text-sm text-ink">Date d&apos;enregistrement</p>
            <p className="mt-1 font-semibold text-navy">
              {new Date(etablissement.createdAt).toLocaleDateString("fr-FR")}
            </p>
          </div>

          <div>
            <p className="text-sm text-ink">Disponibilité sur Scolia</p>
            <p className="mt-1 font-semibold text-navy">
              {etablissement.isActive ? "Actif" : "Désactivé"}
            </p>
          </div>
        </div>
      </section>

      {/* Indicateurs */}
      <section>
        <h2 className="text-lg font-bold text-navy">Activité sur Scolia</h2>

        <p className="mt-1 text-sm text-ink">
          Quelques indicateurs concernant cet établissement.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <article className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-ink">Directeurs rattachés et vérifiés</p>

            <p className="mt-3 text-3xl font-extrabold text-navy">
              {etablissement._count.memberships}
            </p>
          </article>

          <article className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
            <p className="text-sm text-ink">Listes publiées</p>

            <p className="mt-3 text-3xl font-extrabold text-navy">
              {etablissement._count.lists}
            </p>
          </article>
        </div>
      </section>
    </div>
  );
}
