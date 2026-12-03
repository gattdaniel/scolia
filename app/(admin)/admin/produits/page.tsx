import { prisma } from "@/lib/prisma";
import ProductFormModal from "./ProductFormModal";
import EditProductModal from "./EditProductModal";
import ToggleProductStatus from "./ToggleProductStatus";
import Link from "next/link";

export default async function AdminProductsPage() {
  const produits = await prisma.product.findMany({
    orderBy: [{ category: { name: "asc" } }, { name: "asc" }],
    include: {
      category: {
        select: {
          id: true,
          name: true,
        },
      },
      attributes: {
        orderBy: {
          attributeName: "asc",
        },
        select: {
          attributeId: true,
          attributeName: true,
          valueId: true,
          valueNumber: true,
          valueLabel: true,
        },
      },
    },
  });

  return (
    <main className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section>
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-brand shadow-sm">
          <span className="h-2 w-2 rounded-full bg-brand" />
          Administration / Gestion commerciale / Produits
        </p>

        <div className="mt-5 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              Produits
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
              Gérez le catalogue des produits proposés par Scolia, leurs
              caractéristiques et leurs marges commerciales.
            </p>
          </div>

          <div className="shrink-0">
            <ProductFormModal />
          </div>
        </div>
      </section>

      {/* Catalogue des produits */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-blue-50 px-5 py-5 sm:px-6">
          <div>
            <h2 className="text-lg font-extrabold text-navy">
              Catalogue des produits
            </h2>

            <p className="mt-1 text-sm text-ink">
              Consultez et gérez les produits enregistrés sur Scolia.
            </p>
          </div>

          <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-brand">
            {produits.length} produit(s)
          </span>
        </div>

        {produits.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-brand">
              ▣
            </div>

            <h3 className="mt-4 font-extrabold text-navy">
              Aucun produit enregistré
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink">
              Votre catalogue est encore vide. Vous pouvez ajouter vos premiers
              produits à l&apos;aide du bouton situé en haut de cette page.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left text-sm">
              <thead className="bg-[#F4F8FF] text-ink">
                <tr>
                  <th className="px-5 py-4 font-bold">Produit</th>
                  <th className="px-5 py-4 font-bold">Catégorie</th>
                  <th className="px-5 py-4 font-bold">Caractéristiques</th>
                  <th className="px-5 py-4 font-bold">Marge</th>
                  <th className="px-5 py-4 font-bold">Statut</th>
                  <th className="px-5 py-4 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-blue-50">
                {produits.map((produit) => (
                  <tr
                    key={produit.id}
                    className="transition hover:bg-[#F8FAFF]"
                  >
                    {/* Produit */}
                    <td className="px-5 py-4">
                      <p className="font-bold text-navy">{produit.name}</p>
                    </td>

                    {/* Catégorie */}
                    <td className="px-5 py-4">
                      <span className="inline-flex rounded-lg border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-brand">
                        {produit.category.name}
                      </span>
                    </td>

                    {/* Caractéristiques */}
                    <td className="px-5 py-4">
                      {produit.attributes.length > 0 ? (
                        <div className="flex max-w-xs flex-wrap gap-1.5">
                          {produit.attributes.map((attribute) => (
                            <span
                              key={attribute.attributeId}
                              className="inline-flex rounded-lg border border-blue-100 bg-[#F5F9FE] px-2.5 py-1 text-xs text-navy"
                            >
                              <span className="font-semibold">
                                {attribute.attributeName} :
                              </span>

                              <span className="ml-1">
                                {attribute.valueLabel}
                              </span>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <span className="text-xs text-ink">
                          Aucune caractéristique
                        </span>
                      )}
                    </td>

                    {/* Marge */}
                    <td className="px-5 py-4">
                      <span className="font-semibold text-navy">
                        {produit.marginRate !== null
                          ? `${Number(produit.marginRate)} %`
                          : "Marge globale"}
                      </span>
                    </td>

                    {/* Statut */}
                    <td className="px-5 py-4">
                      {produit.isActive ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                          <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                          Actif
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-bold text-slate-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                          Désactivé
                        </span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/produits/${produit.id}`}
                          className="whitespace-nowrap rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs font-bold text-brand transition hover:border-brand hover:bg-blue-50"
                        >
                          Voir les détails
                        </Link>

                        <EditProductModal
                          product={{
                            id: produit.id,
                            name: produit.name,
                            categoryId: produit.category.id,
                            marginRate:
                              produit.marginRate !== null
                                ? Number(produit.marginRate)
                                : null,
                            attributes: produit.attributes.map((attribute) => ({
                              attributeId: attribute.attributeId,
                              attributeName: attribute.attributeName,
                              valueId: attribute.valueId,
                              valueNumber:
                                attribute.valueNumber !== null
                                  ? Number(attribute.valueNumber)
                                  : null,
                              valueLabel: attribute.valueLabel,
                            })),
                          }}
                        />

                        <ToggleProductStatus
                          productId={produit.id}
                          isActive={produit.isActive}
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
