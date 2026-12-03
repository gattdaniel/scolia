import { prisma } from "@/lib/prisma";
import CategoryFormModal from "./CategoryFormModal";
import EditCategoryModal from "./EditCategoryModal";
import ToggleCategoryStatus from "./ToggleCategoryStatus";
import Link from "next/link";

const niveaux: Record<string, string> = {
  MATERNAL: "Maternelle",
  PRIMARY: "Primaire",
  SECONDARY: "Secondaire",
};

export default async function AdminSupplyCategoriesPage() {
  const categories = await prisma.supplyCategory.findMany({
    include: {
      levels: true,
      attributes: {
        where: {
          isActive: true,
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  const categoriesActives = categories.filter(
    (category) => category.isActive,
  ).length;

  return (
    <main className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête */}
      <header>
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm shadow-sm backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-brand" />
          <span className="text-ink">Administration</span>
          <span className="text-blue-300">/</span>
          <span className="text-ink">Référentiel</span>
          <span className="text-blue-300">/</span>
          <span className="font-semibold text-brand">Catégories</span>
        </div>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              Catégories de fournitures
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Gérez les catégories utilisées par les établissements pour
              composer leurs listes de fournitures scolaires.
            </p>
          </div>

          <div className="shrink-0">
            <CategoryFormModal />
          </div>
        </div>
      </header>

      {/* Statistiques */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">
              Catégories enregistrées
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E2EEFE] text-brand">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 5h16M4 12h16M4 19h16" />
              </svg>
            </div>
          </div>

          <p className="mt-3 text-3xl font-extrabold text-navy">
            {categories.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">
              Catégories actives
            </p>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m5 12 4 4L19 6" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
          </div>

          <p className="mt-3 text-3xl font-extrabold text-emerald-600">
            {categoriesActives}
          </p>
        </div>
      </section>

      {/* Liste des catégories */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-50 px-5 py-5 sm:px-6">
          <h2 className="font-bold text-navy">Référentiel des catégories</h2>

          <p className="mt-1 text-sm text-slate-500">
            {categories.length} catégorie(s) enregistrée(s)
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E2EEFE] text-brand">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 5h16M4 12h16M4 19h16" />
              </svg>
            </div>

            <h3 className="mt-4 font-bold text-navy">
              Aucune catégorie enregistrée
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Le référentiel ne contient actuellement aucune catégorie.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#F4F8FF] text-xs uppercase tracking-wide text-ink">
                <tr>
                  <th className="px-6 py-4 font-bold">Catégorie</th>
                  <th className="px-6 py-4 font-bold">Niveaux scolaires</th>
                  <th className="px-6 py-4 font-bold">Caractéristiques</th>
                  <th className="px-6 py-4 font-bold">Statut</th>
                  <th className="px-6 py-4 text-right font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-blue-50">
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="transition-colors hover:bg-[#F8FAFF]"
                  >
                    {/* Catégorie */}
                    <td className="px-6 py-5">
                      <Link
                        href={`/admin/referentiel/categories/${category.id}`}
                        className="font-bold text-navy transition hover:text-brand hover:underline"
                      >
                        {category.name}
                      </Link>

                      <p className="mt-1 text-xs text-slate-400">
                        {category.slug}
                      </p>
                    </td>

                    {/* Niveaux scolaires */}
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-1.5">
                        {category.levels.map((level) => (
                          <span
                            key={level.id}
                            className="rounded-full border border-blue-100 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-brand"
                          >
                            {niveaux[level.level] ?? level.level}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Caractéristiques */}
                    <td className="px-6 py-5">
                      <span className="inline-flex items-center rounded-lg bg-[#F4F8FF] px-3 py-1.5 text-xs font-semibold text-ink">
                        {category.attributes.length} caractéristique(s)
                      </span>
                    </td>

                    {/* Statut */}
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                          category.isActive
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {category.isActive ? "Active" : "Désactivée"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <EditCategoryModal
                          category={{
                            id: category.id,
                            name: category.name,
                            description: category.description,
                            levels: category.levels.map((level) => level.level),
                          }}
                        />

                        <ToggleCategoryStatus
                          id={category.id}
                          isActive={category.isActive}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
