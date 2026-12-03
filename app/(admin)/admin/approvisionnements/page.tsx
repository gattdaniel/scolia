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
    <div className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 pb-12 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-white/70 px-3 py-1 text-xs font-bold text-brand shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand" />
            Administration / Gestion commerciale
          </p>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Approvisionnements
          </h1>

          <p className="mt-2 text-sm text-ink">
            Consultez les achats réellement effectués par Scolia auprès des
            fournisseurs.
          </p>
        </div>

        <Link
          href="/admin/approvisionnements/nouveau"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-brand to-brand-dark px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-900/15 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
          <span className="text-lg leading-none">+</span>
          Nouvel approvisionnement
        </Link>
      </section>

      {/* Statistiques */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100/80 bg-white/90 p-5 shadow-[0_5px_18px_rgba(16,45,99,0.05)] backdrop-blur-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink">
              Nombre d&apos;approvisionnements
            </p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path d="M3 7h18M5 7V4h14v3M5 7v13h14V7M9 11h6m-6 4h6" />
              </svg>
            </span>
          </div>

          <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy">
            {approvisionnements.length.toLocaleString("fr-FR")}
          </p>

          <p className="mt-1 text-xs text-ink/70">
            Opérations d&apos;achat enregistrées
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100/80 bg-white/90 p-5 shadow-[0_5px_18px_rgba(16,45,99,0.05)] backdrop-blur-sm transition hover:-translate-y-1 hover:shadow-lg">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink">Achats terminés</p>

            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path d="m5 12 4 4L19 6" />
                <circle cx="12" cy="12" r="10" />
              </svg>
            </span>
          </div>

          <p className="mt-3 text-3xl font-extrabold tracking-tight text-navy">
            {approvisionnements.length.toLocaleString("fr-FR")}
          </p>

          <p className="mt-1 text-xs text-ink/70">
            Approvisionnements finalisés
          </p>
        </div>
      </section>

      {/* Historique */}
      <section className="overflow-hidden rounded-2xl border border-blue-100/80 bg-white/95 shadow-[0_8px_30px_rgba(16,45,99,0.06)] backdrop-blur-sm">
        <div className="flex flex-col gap-2 border-b border-blue-100 px-5 py-5 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
              >
                <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </span>

            <div>
              <h2 className="font-extrabold text-navy">
                Historique des approvisionnements
              </h2>

              <p className="mt-1 text-sm text-ink">
                Retrouvez les opérations d&apos;achat et leurs coûts.
              </p>
            </div>
          </div>
        </div>

        {approvisionnements.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-brand">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="h-7 w-7"
              >
                <path d="M3 7h18M5 7V4h14v3M5 7v13h14V7M9 11h6m-6 4h6" />
              </svg>
            </span>

            <h3 className="mt-4 font-bold text-navy">
              Aucun approvisionnement enregistré
            </h3>

            <p className="mt-2 text-sm text-ink">
              Les achats effectués par Scolia apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-[#F1F6FF] text-xs uppercase tracking-wide text-ink">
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
                  <tr
                    key={achat.id}
                    className="transition-colors duration-200 hover:bg-blue-50/60"
                  >
                    <td className="px-6 py-4 font-semibold text-navy">
                      {achat.supplierName}
                    </td>

                    <td className="px-6 py-4 text-ink">
                      {new Intl.DateTimeFormat("fr-FR").format(
                        achat.purchaseDate,
                      )}
                    </td>

                    <td className="px-6 py-4 text-ink">{achat.items.length}</td>

                    <td className="px-6 py-4 font-bold text-navy">
                      {formatFCFA(calculerTotal(achat))}
                    </td>

                    <td className="px-6 py-4">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Terminé
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/approvisionnements/${achat.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-blue-100 bg-white px-3 py-2 text-xs font-bold text-navy transition hover:border-blue-200 hover:bg-blue-50"
                      >
                        Voir les détails
                        <span aria-hidden="true">→</span>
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
