import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import SupplierPriceForm from "./SupplierPriceForm";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function ProductDetailsPage({ params }: Props) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isInteger(productId) || productId <= 0) {
    notFound();
  }

  const produit = await prisma.product.findUnique({
    where: { id: productId },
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
          valueLabel: true,
          valueNumber: true,
          valueId: true,
        },
      },
      purchasePrices: {
        orderBy: {
          recordedAt: "desc",
        },
      },
      purchaseItems: {
        where: {
          purchase: {
            status: "COMPLETED",
          },
          unitLandedCost: {
            not: null,
          },
        },
        orderBy: {
          purchase: {
            purchaseDate: "desc",
          },
        },
        take: 1,
        include: {
          purchase: true,
        },
      },
    },
  });

  if (!produit) {
    notFound();
  }

  const parametresCommerciaux = await prisma.commercialSettings.findUnique({
    where: {
      id: 1,
    },
  });

  const formatFCFA = (montant: number) =>
    new Intl.NumberFormat("fr-FR", {
      maximumFractionDigits: 2,
    }).format(montant) + " FCFA";

  // Dernier coût de revient issu d'un achat réellement effectué.
  const dernierApprovisionnement = produit.purchaseItems[0] ?? null;

  const coutRevient = dernierApprovisionnement?.unitLandedCost
    ? Number(dernierApprovisionnement.unitLandedCost)
    : null;

  // Marge spécifique au produit ou marge globale.
  const margeAppliquee =
    produit.marginRate !== null
      ? Number(produit.marginRate)
      : Number(parametresCommerciaux?.defaultMarginRate ?? 20);

  // Calcul du prix de vente.
  const prixVente =
    coutRevient !== null ? coutRevient * (1 + margeAppliquee / 100) : null;

  // Garder uniquement le dernier prix enregistré par fournisseur.
  const derniersPrixParFournisseur = Array.from(
    produit.purchasePrices.reduce((map, prix) => {
      const fournisseur = prix.supplierName.trim().toLowerCase();

      if (!map.has(fournisseur)) {
        map.set(fournisseur, prix);
      }

      return map;
    }, new Map<string, (typeof produit.purchasePrices)[number]>()),
  ).map(([, prix]) => prix);

  // Classer les fournisseurs du moins cher au plus cher.
  const comparaisonPrix = derniersPrixParFournisseur.sort(
    (a, b) => Number(a.purchasePrice) - Number(b.purchasePrice),
  );

  const meilleurPrix = comparaisonPrix[0] ?? null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      {/* EN-TÊTE */}

      <section>
        <Link
          href="/admin/produits"
          className="text-sm font-semibold text-brand hover:underline"
        >
          ← Retour aux produits
        </Link>

        <p className="mt-5 text-sm font-semibold text-brand">
          Administration / Gestion commerciale / Produits
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          {produit.name}
        </h1>

        <p className="mt-2 text-sm text-ink">
          Historique, comparaison des fournisseurs et prix de vente.
        </p>
      </section>

      {/* INFORMATIONS DU PRODUIT */}

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Catégorie</p>

          <p className="mt-2 font-bold text-navy">{produit.category.name}</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Nombre de caractéristiques</p>

          <p className="mt-2 font-bold text-navy">
            {produit.attributes.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Prix fournisseurs enregistrés</p>

          <p className="mt-2 font-bold text-navy">
            {produit.purchasePrices.length}
          </p>
        </div>
      </section>

      {/* CARACTÉRISTIQUES DU PRODUIT */}

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">
            Caractéristiques du produit
          </h2>

          <p className="mt-1 text-sm text-ink">
            Informations descriptives définies pour ce produit.
          </p>
        </div>

        {produit.attributes.length === 0 ? (
          <div className="px-6 py-10 text-center">
            <p className="text-sm text-ink">
              Aucune caractéristique enregistrée pour ce produit.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {produit.attributes.map((attribute) => (
              <div
                key={attribute.attributeId}
                className="rounded-xl bg-[#F4F7FC] p-4"
              >
                <p className="text-sm text-ink">{attribute.attributeName}</p>

                <p className="mt-2 font-bold text-navy">
                  {attribute.valueLabel}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* CALCUL DU PRIX DE VENTE */}

      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-extrabold text-navy">
              Calcul du prix de vente
            </h2>

            <p className="mt-1 text-sm text-ink">
              Basé sur le dernier coût de revient connu.
            </p>
          </div>

          <span className="inline-flex w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand">
            Calcul automatique
          </span>
        </div>

        {coutRevient === null ? (
          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <p className="font-bold text-amber-800">
              Coût de revient indisponible
            </p>

            <p className="mt-1 text-sm text-amber-700">
              Enregistrez un approvisionnement terminé pour ce produit afin de
              pouvoir calculer son prix de vente.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl bg-[#F4F7FC] p-4">
                <p className="text-sm text-ink">Dernier coût de revient</p>

                <p className="mt-2 text-xl font-extrabold text-navy">
                  {formatFCFA(coutRevient)}
                </p>
              </div>

              <div className="rounded-xl bg-[#F4F7FC] p-4">
                <p className="text-sm text-ink">Marge appliquée</p>

                <p className="mt-2 text-xl font-extrabold text-navy">
                  {margeAppliquee} %
                </p>

                <p className="mt-1 text-xs text-ink">
                  {produit.marginRate !== null
                    ? "Marge propre au produit"
                    : "Marge commerciale globale"}
                </p>
              </div>

              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4">
                <p className="text-sm font-semibold text-brand">
                  Prix de vente unitaire
                </p>

                <p className="mt-2 text-xl font-extrabold text-brand">
                  {formatFCFA(prixVente!)}
                </p>
              </div>
            </div>

            <div className="mt-5 border-t border-blue-100 pt-4">
              <p className="text-sm text-ink">
                Dernier approvisionnement pris en compte :
                <strong className="ml-1 text-navy">
                  #{dernierApprovisionnement?.purchase.id}
                </strong>
              </p>

              {dernierApprovisionnement && (
                <p className="mt-1 text-xs text-ink">
                  Date :{" "}
                  {new Intl.DateTimeFormat("fr-FR").format(
                    dernierApprovisionnement.purchase.purchaseDate,
                  )}
                </p>
              )}
            </div>
          </>
        )}
      </section>

      {/* COMPARAISON DES PRIX ACTUELS */}

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">
            Comparaison des fournisseurs
          </h2>

          <p className="mt-1 text-sm text-ink">
            Comparaison basée sur le dernier prix enregistré pour chaque
            fournisseur.
          </p>
        </div>

        {comparaisonPrix.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <h3 className="font-bold text-navy">Comparaison indisponible</h3>

            <p className="mt-2 text-sm text-ink">
              Enregistrez au moins un prix fournisseur pour effectuer une
              comparaison.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-ink">
                <tr>
                  <th className="px-6 py-4 font-bold">Classement</th>
                  <th className="px-6 py-4 font-bold">Fournisseur</th>
                  <th className="px-6 py-4 font-bold">Dernier prix unitaire</th>
                  <th className="px-6 py-4 font-bold">Quantité concernée</th>
                  <th className="px-6 py-4 font-bold">Date du prix</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-blue-50">
                {comparaisonPrix.map((prix, index) => {
                  const estMeilleurPrix = prix.id === meilleurPrix?.id;

                  return (
                    <tr
                      key={prix.id}
                      className={
                        estMeilleurPrix
                          ? "bg-emerald-50/70"
                          : "transition hover:bg-blue-50/40"
                      }
                    >
                      <td className="px-6 py-4 font-bold text-navy">
                        {index + 1}

                        {estMeilleurPrix && (
                          <span className="ml-2 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-700">
                            Meilleur prix
                          </span>
                        )}
                      </td>

                      <td className="px-6 py-4 font-semibold text-navy">
                        {prix.supplierName}
                      </td>

                      <td className="px-6 py-4 font-bold text-navy">
                        {formatFCFA(Number(prix.purchasePrice))}
                      </td>

                      <td className="px-6 py-4 text-ink">{prix.quantity}</td>

                      <td className="px-6 py-4 text-ink">
                        {new Intl.DateTimeFormat("fr-FR").format(
                          prix.recordedAt,
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {meilleurPrix && (
          <div className="border-t border-blue-100 px-5 py-4 sm:px-6">
            <p className="text-sm text-ink">
              Prix le plus bas actuellement enregistré :
              <strong className="ml-1 text-emerald-700">
                {meilleurPrix.supplierName} —{" "}
                {formatFCFA(Number(meilleurPrix.purchasePrice))}
              </strong>
            </p>
          </div>
        )}
      </section>

      {/* FORMULAIRE PRIX FOURNISSEUR */}

      <SupplierPriceForm productId={produit.id} />

      {/* HISTORIQUE COMPLET DES PRIX */}

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">
            Historique des prix fournisseurs
          </h2>

          <p className="mt-1 text-sm text-ink">
            Consultez tous les prix enregistrés pour ce produit, y compris les
            anciens.
          </p>
        </div>

        {produit.purchasePrices.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-bold text-navy">
              Aucun prix fournisseur enregistré
            </h3>

            <p className="mt-2 text-sm text-ink">
              Les prix communiqués par les fournisseurs apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-ink">
                <tr>
                  <th className="px-6 py-4 font-bold">Fournisseur</th>
                  <th className="px-6 py-4 font-bold">Prix unitaire</th>
                  <th className="px-6 py-4 font-bold">Quantité concernée</th>
                  <th className="px-6 py-4 font-bold">Date</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-blue-50">
                {produit.purchasePrices.map((prix) => (
                  <tr key={prix.id}>
                    <td className="px-6 py-4 font-semibold text-navy">
                      {prix.supplierName}
                    </td>

                    <td className="px-6 py-4 text-ink">
                      {formatFCFA(Number(prix.purchasePrice))}
                    </td>

                    <td className="px-6 py-4 text-ink">{prix.quantity}</td>

                    <td className="px-6 py-4 text-ink">
                      {new Intl.DateTimeFormat("fr-FR").format(prix.recordedAt)}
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
