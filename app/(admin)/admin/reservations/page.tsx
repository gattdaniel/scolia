import { prisma } from "@/lib/prisma";
import GestionStatutReservation from "./GestionStatutReservation";

export default async function AdminReservationsPage() {
  const reservations = await prisma.packReservation.findMany({
    include: {
      supplyList: {
        include: {
          school: {
            select: {
              name: true,
            },
          },
          schoolClass: {
            select: {
              name: true,
            },
          },
        },
      },
      items: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const formatFCFA = (montant: number) =>
    new Intl.NumberFormat("fr-FR").format(montant) + " FCFA";

  const formatDate = (date: Date) =>
    new Intl.DateTimeFormat("fr-FR", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(date);

  const obtenirStatut = (statut: (typeof reservations)[number]["status"]) => {
    switch (statut) {
      case "PENDING":
        return {
          label: "En attente",
          className: "border-amber-200 bg-amber-50 text-amber-700",
        };

      case "CONFIRMED":
        return {
          label: "Confirmée",
          className: "border-blue-200 bg-blue-50 text-blue-700",
        };

      case "CANCELLED":
        return {
          label: "Annulée",
          className: "border-red-200 bg-red-50 text-red-700",
        };

      case "FULFILLED":
        return {
          label: "Traitée",
          className: "border-emerald-200 bg-emerald-50 text-emerald-700",
        };

      default:
        return {
          label: "Inconnu",
          className: "border-slate-200 bg-slate-100 text-slate-700",
        };
    }
  };

  const nombreEnAttente = reservations.filter(
    (reservation) => reservation.status === "PENDING",
  ).length;

  const nombreConfirmees = reservations.filter(
    (reservation) => reservation.status === "CONFIRMED",
  ).length;

  const nombreTraitees = reservations.filter(
    (reservation) => reservation.status === "FULFILLED",
  ).length;

  return (
    <main className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête */}
      <header>
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm shadow-sm backdrop-blur">
          <span className="h-2 w-2 rounded-full bg-brand" />
          <span className="text-ink">Administration</span>
          <span className="text-blue-300">/</span>
          <span className="text-ink">Gestion commerciale</span>
          <span className="text-blue-300">/</span>
          <span className="font-semibold text-brand">Réservations</span>
        </div>

        <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Réservations
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Consultez les demandes de réservation envoyées par les parents pour
          les fournitures commercialisées par Scolia.
        </p>
      </header>

      {/* Statistiques */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">
              Total des réservations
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
                <path d="M8 6h13M8 12h13M8 18h13" />
                <path d="M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-navy">
            {reservations.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">En attente</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-amber-600">
            {nombreEnAttente}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">Confirmées</p>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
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
              </svg>
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-blue-600">
            {nombreConfirmees}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-slate-500">Traitées</p>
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
                <path d="M9 12l2 2 4-4" />
                <circle cx="12" cy="12" r="9" />
              </svg>
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-emerald-600">
            {nombreTraitees}
          </p>
        </div>
      </section>

      {/* Historique */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-50 px-5 py-5 sm:px-6">
          <h2 className="font-bold text-navy">Historique des réservations</h2>

          <p className="mt-1 text-sm text-slate-500">
            Retrouvez les demandes des parents et le détail des produits
            sélectionnés.
          </p>
        </div>

        {reservations.length === 0 ? (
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
                <path d="M8 6h13M8 12h13M8 18h13" />
                <path d="M3 6h.01M3 12h.01M3 18h.01" />
              </svg>
            </div>

            <h3 className="mt-4 font-bold text-navy">
              Aucune réservation enregistrée
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Les réservations effectuées par les parents apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px] text-left text-sm">
              <thead className="bg-[#F4F8FF] text-xs uppercase tracking-wide text-ink">
                <tr>
                  <th className="px-6 py-4 font-bold">Parent</th>
                  <th className="px-6 py-4 font-bold">Établissement</th>
                  <th className="px-6 py-4 font-bold">Produits réservés</th>
                  <th className="px-6 py-4 font-bold">Montant estimé</th>
                  <th className="px-6 py-4 font-bold">Date</th>
                  <th className="px-6 py-4 font-bold">Statut</th>
                  <th className="px-6 py-4 font-bold">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-blue-50">
                {reservations.map((reservation) => {
                  const statut = obtenirStatut(reservation.status);

                  return (
                    <tr
                      key={reservation.id}
                      className="transition-colors hover:bg-[#F8FAFF]"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-navy">
                          {reservation.parentName}
                        </p>

                        <a
                          href={`tel:${reservation.parentPhone}`}
                          className="mt-1 inline-block text-xs font-medium text-brand hover:underline"
                        >
                          {reservation.parentPhone}
                        </a>

                        <p className="mt-1 text-xs text-slate-400">
                          Réservation N° {reservation.id}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-navy">
                          {reservation.supplyList.school.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Classe : {reservation.supplyList.schoolClass.name}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          Année : {reservation.supplyList.schoolYear}
                        </p>
                      </td>

                      <td className="max-w-xs px-6 py-4">
                        <p className="font-semibold text-navy">
                          {reservation.items.length} article(s)
                        </p>

                        <ul className="mt-2 space-y-1 text-xs text-slate-500">
                          {reservation.items.map((item) => (
                            <li key={item.id}>
                              {item.productName} × {item.quantity}
                            </li>
                          ))}
                        </ul>
                      </td>

                      <td className="px-6 py-4 font-bold text-navy">
                        {formatFCFA(Number(reservation.totalAmount))}
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        {formatDate(reservation.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${statut.className}`}
                        >
                          {statut.label}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <GestionStatutReservation
                          reservationId={reservation.id}
                          status={reservation.status}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
