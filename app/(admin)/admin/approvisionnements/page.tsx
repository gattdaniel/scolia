import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function AdminPurchasesPage() {
  const approvisionnements = await prisma.supplyPurchase.findMany({
    include: {
      items: {
        include: {
          product: true,
        },
      },
    },
    orderBy: {
      purchaseDate: "desc",
    },
  });

  const formatFCFA = (montant: number) =>
    new Intl.NumberFormat("fr-FR").format(montant) + " FCFA";

  const calculerTotal = (achat: (typeof approvisionnements)[number]) => {
    const totalProduits = achat.items.reduce(
      (total, item) => total + Number(item.unitPurchasePrice) * item.quantity,
      0,
    );

    return (
      totalProduits + Number(achat.transportCost) + Number(achat.otherCosts)
    );
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-brand">
            Administration / Gestion commerciale
          </p>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Approvisionnements
          </h1>

          <p className="mt-2 text-sm text-ink">
            Consultez les achats réellement effectués par Scolia auprès des
            fournisseurs.
          </p>
        </div>

        <Link
          href="/admin/approvisionnements/nouveau"
          className="inline-flex items-center justify-center rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
        >
          + Nouvel approvisionnement
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Nombre d&apos;approvisionnements</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">
            {approvisionnements.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Achats terminés</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">
            {approvisionnements.length}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">
            Historique des approvisionnements
          </h2>

          <p className="mt-1 text-sm text-ink">
            Retrouvez les opérations d&apos;achat et leurs coûts.
          </p>
        </div>

        {approvisionnements.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-bold text-navy">
              Aucun approvisionnement enregistré
            </h3>

            <p className="mt-2 text-sm text-ink">
              Les achats effectués par Scolia apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-ink">
                <tr>
                  <th className="px-6 py-4 font-bold">Fournisseur</th>
                  <th className="px-6 py-4 font-bold">Date</th>
                  <th className="px-6 py-4 font-bold">Articles</th>
                  <th className="px-6 py-4 font-bold">Coût total</th>
                  <th className="px-6 py-4 font-bold">Statut</th>
                  <th className="px-6 py-4 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-blue-50">
                {approvisionnements.map((achat) => (
                  <tr key={achat.id} className="transition hover:bg-blue-50/40">
                    <td className="px-6 py-4 font-semibold text-navy">
                      {achat.supplierName}
                    </td>

                    <td className="px-6 py-4 text-ink">
                      {new Intl.DateTimeFormat("fr-FR").format(
                        achat.purchaseDate,
                      )}
                    </td>

                    <td className="px-6 py-4 text-ink">{achat.items.length}</td>

                    <td className="px-6 py-4 font-semibold text-navy">
                      {formatFCFA(calculerTotal(achat))}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        Terminé
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/approvisionnements/${achat.id}`}
                        className="rounded-lg border border-blue-100 px-3 py-2 text-xs font-bold text-navy transition hover:bg-blue-50"
                      >
                        Voir les détails
                      </Link>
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
