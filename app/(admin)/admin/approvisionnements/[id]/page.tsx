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
    <div className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[#EDF4FF] bg-[radial-gradient(ellipse_at_10%_5%,rgba(59,130,246,0.16),transparent_35%),radial-gradient(ellipse_at_90%_90%,rgba(99,102,241,0.10),transparent_35%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EAF1FF_100%)] px-4 pb-12 pt-6 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section>
        <Link
          href="/admin/approvisionnements"
          className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-bold text-brand shadow-sm transition hover:border-brand hover:bg-blue-50"
        >
          <span aria-hidden="true">←</span>
          Retour aux approvisionnements
        </Link>

        <div className="mt-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-brand shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand" />
            Administration / Gestion commerciale / Approvisionnements
          </p>

          <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
                Approvisionnement #{achat.id}
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
                Consultez les détails de l&apos;achat, les produits acquis et la
                répartition des coûts de revient.
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs font-bold text-emerald-700">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Achat terminé
            </span>
          </div>
        </div>
      </section>

      {/* Informations générales */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_8px_24px_rgba(30,64,175,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
              🏢
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                Fournisseur
              </p>
              <p className="mt-1 font-extrabold text-navy">
                {achat.supplierName}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_8px_24px_rgba(30,64,175,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-xl">
              📅
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                Date d&apos;achat
              </p>
              <p className="mt-1 font-extrabold text-navy">
                {new Intl.DateTimeFormat("fr-FR").format(achat.purchaseDate)}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_8px_24px_rgba(30,64,175,0.05)] transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
              ✓
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink">
                Statut
              </p>
              <span className="mt-1 inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                Terminé
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Produits achetés */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_10px_30px_rgba(30,64,175,0.06)]">
        <div className="flex flex-col justify-between gap-2 border-b border-blue-100 bg-gradient-to-r from-white to-[#F4F8FF] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-extrabold text-navy">Produits achetés</h2>
            <p className="mt-1 text-sm text-ink">
              Détail des articles, des prix payés et des coûts de revient
              calculés.
            </p>
          </div>

          <span className="inline-flex w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-brand">
            {achat.items.length} article(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-[#F1F6FF] text-xs uppercase tracking-wide text-ink">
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
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-[#F8FAFF]"
                >
                  <td className="px-6 py-4 font-bold text-navy">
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

                  <td className="px-6 py-4 font-extrabold text-brand">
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

      {/* Récapitulatif financier */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-[0_10px_30px_rgba(30,64,175,0.06)]">
        <div className="border-b border-blue-100 bg-gradient-to-r from-white to-[#F4F8FF] px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">Récapitulatif financier</h2>
          <p className="mt-1 text-sm text-ink">
            Synthèse des dépenses et vérification de la répartition des frais.
          </p>
        </div>

        <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-ink">
              Détail des dépenses
            </h3>

            <div className="flex justify-between gap-4 rounded-xl bg-[#F8FAFF] px-4 py-3">
              <span className="text-sm text-ink">Total des produits</span>
              <strong className="text-sm text-navy">
                {formatFCFA(totalProduits)}
              </strong>
            </div>

            <div className="flex justify-between gap-4 rounded-xl bg-[#F8FAFF] px-4 py-3">
              <span className="text-sm text-ink">Transport</span>
              <strong className="text-sm text-navy">
                {formatFCFA(transportCost)}
              </strong>
            </div>

            <div className="flex justify-between gap-4 rounded-xl bg-[#F8FAFF] px-4 py-3">
              <span className="text-sm text-ink">Autres frais</span>
              <strong className="text-sm text-navy">
                {formatFCFA(otherCosts)}
              </strong>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wide text-ink">
              Contrôle de la répartition des frais
            </h3>

            <div className="flex justify-between gap-4 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3">
              <span className="text-sm text-ink">
                Transport réparti sur les produits
              </span>
              <strong className="text-sm text-navy">
                {formatFCFA(totalTransportAttribue)}
              </strong>
            </div>

            <div className="flex justify-between gap-4 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3">
              <span className="text-sm text-ink">Autres frais répartis</span>
              <strong className="text-sm text-navy">
                {formatFCFA(totalAutresFraisAttribues)}
              </strong>
            </div>
          </div>
        </div>

        <div className="border-t border-blue-100 bg-gradient-to-r from-[#F1F6FF] to-[#EAF2FF] px-5 py-5 sm:px-6">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-ink">
                Coût total de l&apos;approvisionnement
              </p>
              <p className="mt-1 text-xs text-ink">
                Produits + transport + autres frais
              </p>
            </div>

            <strong className="text-2xl font-extrabold tracking-tight text-brand">
              {formatFCFA(totalGeneral)}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}
