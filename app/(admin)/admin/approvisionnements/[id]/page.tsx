import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function PurchaseDetailsPage({ params }: Props) {
  const { id } = await params;
  const purchaseId = Number(id);

  if (!Number.isInteger(purchaseId) || purchaseId <= 0) {
    notFound();
  }

  const achat = await prisma.supplyPurchase.findUnique({
    where: {
      id: purchaseId,
    },
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
  });

  if (!achat) {
    notFound();
  }

  const formatFCFA = (montant: number) =>
    new Intl.NumberFormat("fr-FR", {
      maximumFractionDigits: 4,
    }).format(montant) + " FCFA";

  const totalProduits = achat.items.reduce(
    (total, item) => total + Number(item.unitPurchasePrice) * item.quantity,
    0,
  );

  const transportCost = Number(achat.transportCost);
  const otherCosts = Number(achat.otherCosts);
  const totalGeneral = totalProduits + transportCost + otherCosts;

  const totalTransportAttribue = achat.items.reduce(
    (total, item) => total + Number(item.allocatedTransportCost ?? 0),
    0,
  );

  const totalAutresFraisAttribues = achat.items.reduce(
    (total, item) => total + Number(item.allocatedOtherCosts ?? 0),
    0,
  );

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      <section>
        <Link
          href="/admin/approvisionnements"
          className="text-sm font-semibold text-brand hover:underline"
        >
          ← Retour aux approvisionnements
        </Link>

        <p className="mt-5 text-sm font-semibold text-brand">
          Administration / Gestion commerciale / Approvisionnements
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Approvisionnement #{achat.id}
        </h1>

        <p className="mt-2 text-sm text-ink">
          Détails de l&apos;achat effectué auprès du fournisseur.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Fournisseur</p>
          <p className="mt-2 font-bold text-navy">{achat.supplierName}</p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Date d&apos;achat</p>
          <p className="mt-2 font-bold text-navy">
            {new Intl.DateTimeFormat("fr-FR").format(achat.purchaseDate)}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Statut</p>
          <span className="mt-2 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
            Terminé
          </span>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">Produits achetés</h2>

          <p className="mt-1 text-sm text-ink">
            Détail des articles, des prix payés et des coûts de revient
            calculés.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-ink">
              <tr>
                <th className="px-6 py-4 font-bold">Produit</th>
                <th className="px-6 py-4 font-bold">Quantité</th>
                <th className="px-6 py-4 font-bold">
                  Prix d&apos;achat unitaire
                </th>
                <th className="px-6 py-4 font-bold">Sous-total</th>
                <th className="px-6 py-4 font-bold">Transport attribué</th>
                <th className="px-6 py-4 font-bold">Autres frais attribués</th>
                <th className="px-6 py-4 font-bold">
                  Coût de revient unitaire
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-blue-50">
              {achat.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-6 py-4 font-semibold text-navy">
                    {item.product.name}
                  </td>

                  <td className="px-6 py-4 text-ink">{item.quantity}</td>

                  <td className="px-6 py-4 text-ink">
                    {formatFCFA(Number(item.unitPurchasePrice))}
                  </td>

                  <td className="px-6 py-4 font-semibold text-navy">
                    {formatFCFA(Number(item.unitPurchasePrice) * item.quantity)}
                  </td>

                  <td className="px-6 py-4 text-ink">
                    {item.allocatedTransportCost !== null
                      ? formatFCFA(Number(item.allocatedTransportCost))
                      : "—"}
                  </td>

                  <td className="px-6 py-4 text-ink">
                    {item.allocatedOtherCosts !== null
                      ? formatFCFA(Number(item.allocatedOtherCosts))
                      : "—"}
                  </td>

                  <td className="px-6 py-4 font-bold text-brand">
                    {item.unitLandedCost !== null
                      ? formatFCFA(Number(item.unitLandedCost))
                      : "Non calculé"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-extrabold text-navy">Récapitulatif financier</h2>

        <div className="mt-5 space-y-4 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-ink">Total des produits</span>
            <strong className="text-navy">{formatFCFA(totalProduits)}</strong>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-ink">Transport</span>
            <strong className="text-navy">{formatFCFA(transportCost)}</strong>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-ink">Autres frais</span>
            <strong className="text-navy">{formatFCFA(otherCosts)}</strong>
          </div>

          <div className="border-t border-blue-100 pt-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-ink">
              Contrôle de la répartition des frais
            </p>

            <div className="flex justify-between gap-4">
              <span className="text-ink">
                Transport réparti sur les produits
              </span>
              <strong className="text-navy">
                {formatFCFA(totalTransportAttribue)}
              </strong>
            </div>

            <div className="mt-3 flex justify-between gap-4">
              <span className="text-ink">Autres frais répartis</span>
              <strong className="text-navy">
                {formatFCFA(totalAutresFraisAttribues)}
              </strong>
            </div>
          </div>

          <div className="border-t border-blue-100 pt-4">
            <div className="flex justify-between gap-4">
              <span className="font-bold text-navy">
                Coût total de l&apos;approvisionnement
              </span>

              <strong className="text-lg text-brand">
                {formatFCFA(totalGeneral)}
              </strong>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
