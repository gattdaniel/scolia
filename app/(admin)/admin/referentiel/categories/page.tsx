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
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section>
        <p className="text-sm font-semibold text-brand">
          Administration / Référentiel
        </p>

        <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Catégories de fournitures
          </h1>

          <CategoryFormModal />
        </div>

        <p className="mt-2 text-sm text-ink">
          Gérez les catégories utilisées par les établissements pour composer
          leurs listes de fournitures scolaires.
        </p>
      </section>

      {/* Statistiques */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100/80 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-ink">
            Catégories enregistrées
          </p>

          <p className="mt-2 text-3xl font-extrabold text-navy">
            {categories.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100/80 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-ink">Catégories actives</p>

          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {categoriesActives}
          </p>
        </div>
      </section>

      {/* Liste des catégories */}
      <section className="overflow-hidden rounded-2xl border border-blue-100/80 bg-white shadow-[0_5px_18px_rgba(16,45,99,0.05)]">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">
            Référentiel des catégories
          </h2>

          <p className="mt-1 text-sm text-ink">
            {categories.length} catégorie(s) enregistrée(s)
          </p>
        </div>

        {categories.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-bold text-navy">
              Aucune catégorie enregistrée
            </h3>

            <p className="mt-2 text-sm text-ink">
              Le référentiel ne contient actuellement aucune catégorie.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-ink">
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
                    className="transition hover:bg-blue-50/40"
                  >
                    {/* Catégorie */}
                    <td className="px-6 py-5">
                      <Link
                        href={`/admin/referentiel/categories/${category.id}`}
                        className="font-bold text-navy transition hover:text-brand hover:underline"
                      >
                        {category.name}
                      </Link>

                      <p className="mt-1 text-xs text-ink">{category.slug}</p>
                    </td>

                    {/* Niveaux scolaires */}
                    <td className="px-6 py-5">
                      <div className="flex flex-wrap gap-1.5">
                        {category.levels.map((level) => (
                          <span
                            key={level.id}
                            className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-brand"
                          >
                            {niveaux[level.level] ?? level.level}
                          </span>
                        ))}
                      </div>
                    </td>

                    {/* Caractéristiques */}
                    <td className="px-6 py-5 text-ink">
                      {category.attributes.length}
                    </td>

                    {/* Statut */}
                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          category.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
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
    </div>
  );
}
