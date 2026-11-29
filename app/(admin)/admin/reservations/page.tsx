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
          className: "bg-amber-50 text-amber-700",
        };

      case "CONFIRMED":
        return {
          label: "Confirmée",
          className: "bg-blue-50 text-blue-700",
        };

      case "CANCELLED":
        return {
          label: "Annulée",
          className: "bg-red-50 text-red-700",
        };

      case "FULFILLED":
        return {
          label: "Traitée",
          className: "bg-emerald-50 text-emerald-700",
        };

      default:
        return {
          label: "Inconnu",
          className: "bg-gray-100 text-gray-700",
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
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      <section>
        <p className="text-sm font-semibold text-brand">
          Administration / Gestion commerciale
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Réservations
        </h1>

        <p className="mt-2 text-sm text-ink">
          Consultez les demandes de réservation envoyées par les parents pour
          les fournitures commercialisées par Scolia.
        </p>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Total des réservations</p>
          <p className="mt-2 text-2xl font-extrabold text-navy">
            {reservations.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">En attente</p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">
            {nombreEnAttente}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Confirmées</p>
          <p className="mt-2 text-2xl font-extrabold text-blue-600">
            {nombreConfirmees}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5">
          <p className="text-sm text-ink">Traitées</p>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            {nombreTraitees}
          </p>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">
            Historique des réservations
          </h2>

          <p className="mt-1 text-sm text-ink">
            Retrouvez les demandes des parents et le détail des produits
            sélectionnés.
          </p>
        </div>

        {reservations.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-bold text-navy">
              Aucune réservation enregistrée
            </h3>

            <p className="mt-2 text-sm text-ink">
              Les réservations effectuées par les parents apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px] text-left text-sm">
              <thead className="bg-[#F4F7FC] text-xs uppercase tracking-wide text-ink">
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
                      className="transition hover:bg-blue-50/40"
                    >
                      <td className="px-6 py-4">
                        <p className="font-semibold text-navy">
                          {reservation.parentName}
                        </p>

                        <a
                          href={`tel:${reservation.parentPhone}`}
                          className="mt-1 inline-block text-xs text-brand hover:underline"
                        >
                          {reservation.parentPhone}
                        </a>

                        <p className="mt-1 text-xs text-ink">
                          Réservation N° {reservation.id}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <p className="font-semibold text-navy">
                          {reservation.supplyList.school.name}
                        </p>

                        <p className="mt-1 text-xs text-ink">
                          Classe : {reservation.supplyList.schoolClass.name}
                        </p>

                        <p className="mt-1 text-xs text-ink">
                          Année : {reservation.supplyList.schoolYear}
                        </p>
                      </td>

                      <td className="max-w-xs px-6 py-4">
                        <p className="font-semibold text-navy">
                          {reservation.items.length} article(s)
                        </p>

                        <ul className="mt-2 space-y-1 text-xs text-ink">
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

                      <td className="px-6 py-4 text-ink">
                        {formatDate(reservation.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${statut.className}`}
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
    </div>
  );
}
