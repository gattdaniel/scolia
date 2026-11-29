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
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      {/* EN-TÊTE */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand">
            Administration / Gestion commerciale
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Produits
          </h1>

          <p className="mt-2 text-sm text-ink">
            Gérez le catalogue des produits proposés par Scolia.
          </p>
        </div>

        <ProductFormModal />
      </section>

      {/* LISTE DES PRODUITS */}
      <section className="overflow-hidden rounded-2xl border border-blue-100/80 bg-white shadow-[0_5px_18px_rgba(16,45,99,0.05)]">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">Catalogue des produits</h2>

          <p className="mt-1 text-sm text-ink">
            {produits.length} produit(s) enregistré(s)
          </p>
        </div>

        {produits.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-brand">
              ▣
            </div>

            <h3 className="mt-4 font-bold text-navy">
              Aucun produit enregistré
            </h3>

            <p className="mt-2 text-sm text-ink">
              Votre catalogue est encore vide. Les produits pourront être
              ajoutés ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-ink">
                <tr>
                  <th className="px-6 py-4 font-bold">Produit</th>
                  <th className="px-6 py-4 font-bold">Catégorie</th>
                  <th className="px-6 py-4 font-bold">Caractéristiques</th>
                  <th className="px-6 py-4 font-bold">Marge</th>
                  <th className="px-6 py-4 font-bold">Statut</th>
                  <th className="px-6 py-4 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-blue-50">
                {produits.map((produit) => (
                  <tr
                    key={produit.id}
                    className="transition hover:bg-blue-50/40"
                  >
                    {/* NOM */}

                    <td className="px-6 py-4 font-semibold text-navy">
                      {produit.name}
                    </td>

                    {/* CATÉGORIE */}

                    <td className="px-6 py-4 text-ink">
                      {produit.category.name}
                    </td>

                    {/* CARACTÉRISTIQUES */}

                    <td className="px-6 py-4">
                      {produit.attributes.length > 0 ? (
                        <div className="flex max-w-xs flex-wrap gap-1.5">
                          {produit.attributes.map((attribute) => (
                            <span
                              key={attribute.attributeId}
                              className="inline-flex rounded-lg bg-blue-50 px-2.5 py-1 text-xs text-navy"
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

                    {/* MARGE */}

                    <td className="px-6 py-4 text-ink">
                      {produit.marginRate !== null
                        ? `${Number(produit.marginRate)} %`
                        : "Marge globale"}
                    </td>

                    {/* STATUT */}

                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                          produit.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {produit.isActive ? "Actif" : "Désactivé"}
                      </span>
                    </td>

                    {/* ACTIONS */}

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/produits/${produit.id}`}
                          className="rounded-lg border border-blue-100 px-3 py-2 text-xs font-bold text-navy transition hover:bg-blue-50"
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
    </div>
  );
}
