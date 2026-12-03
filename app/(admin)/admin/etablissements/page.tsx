import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function EtablissementsPage({
  searchParams,
}: {
  searchParams: Promise<{
    recherche?: string;
    statut?: string;
    activation?: string;
  }>;
}) {
  const params = await searchParams;

  const recherche = params.recherche?.trim() || "";
  const statut = params.statut || "";
  const activation = params.activation || "";

  const activationValide =
    activation === "ACTIF"
      ? true
      : activation === "SUSPENDU"
        ? false
        : undefined;

  const statutsValides = [
    "PENDING_VERIFICATION",
    "VERIFIED",
    "REJECTED",
    "DEMO",
  ] as const;

  const statutValide = statutsValides.find((item) => item === statut);

  const etablissements = await prisma.school.findMany({
    where: {
      AND: [
        recherche
          ? {
              OR: [
                {
                  name: {
                    contains: recherche,
                    mode: "insensitive",
                  },
                },
                {
                  city: {
                    contains: recherche,
                    mode: "insensitive",
                  },
                },
              ],
            }
          : {},
        statutValide
          ? {
              status: statutValide,
            }
          : {},
        activationValide !== undefined ? { isActive: activationValide } : {},
      ],
    },

    orderBy: {
      createdAt: "desc",
    },

    include: {
      _count: {
        select: {
          memberships: {
            where: {
              role: "DIRECTOR",
              status: "VERIFIED",
            },
          },
          lists: {
            where: {
              status: "PUBLISHED",
            },
          },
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
          Administration / Gestion des établissements
        </p>

        <div className="mt-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Établissements
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
            Supervisez les établissements présents sur la plateforme Scolia.
            Consultez leur statut, leur accès et leur activité.
          </p>
        </div>
      </section>

      {/* Filtres */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-extrabold text-navy">
            Rechercher et filtrer
          </h2>
          <p className="mt-1 text-sm text-ink">
            Affinez la liste selon le nom, le statut ou l&apos;accès à Scolia.
          </p>
        </div>

        <div className="grid items-end gap-4 lg:grid-cols-[1.5fr_1fr_1fr_auto]">
          <div>
            <label
              htmlFor="recherche"
              className="mb-2 block text-sm font-semibold text-navy"
            >
              Rechercher un établissement
            </label>

            <input
              id="recherche"
              name="recherche"
              type="search"
              defaultValue={recherche}
              placeholder="Nom ou ville..."
              className="h-12 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10"
            />
          </div>

          <div>
            <label
              htmlFor="statut"
              className="mb-2 block text-sm font-semibold text-navy"
            >
              Statut de vérification
            </label>

            <select
              id="statut"
              name="statut"
              defaultValue={statutValide || ""}
              className="h-12 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 text-sm text-navy outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10"
            >
              <option value="">Tous les statuts</option>
              <option value="VERIFIED">Vérifié</option>
              <option value="PENDING_VERIFICATION">En attente</option>
              <option value="REJECTED">Rejeté</option>
              <option value="DEMO">Démonstration</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="activation"
              className="mb-2 block text-sm font-semibold text-navy"
            >
              Accès à Scolia
            </label>

            <select
              id="activation"
              name="activation"
              defaultValue={activation}
              className="h-12 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 text-sm text-navy outline-none transition focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10"
            >
              <option value="">Tous les accès</option>
              <option value="ACTIF">Actifs</option>
              <option value="SUSPENDU">Suspendus</option>
            </select>
          </div>

          <div className="flex h-12 items-center gap-2">
            <button
              type="submit"
              className="h-12 rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark hover:shadow-md"
            >
              Rechercher
            </button>

            <Link
              href="/admin/etablissements"
              className="flex h-12 items-center rounded-xl border border-blue-100 bg-white px-4 text-sm font-semibold text-ink transition hover:border-brand hover:bg-blue-50 hover:text-brand"
            >
              Effacer
            </Link>
          </div>
        </div>
      </section>

      {/* Tableau des établissements */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-blue-50 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-extrabold text-navy">
              Liste des établissements
            </h2>
            <p className="mt-1 text-sm text-ink">
              Consultez les établissements enregistrés sur Scolia.
            </p>
          </div>

          <span className="inline-flex w-fit items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-brand">
            {etablissements.length} établissement(s)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-[#F4F8FF] text-ink">
              <tr>
                <th className="px-5 py-4 font-bold">Établissement</th>
                <th className="px-5 py-4 font-bold">Ville</th>
                <th className="px-5 py-4 font-bold">Statut</th>
                <th className="px-5 py-4 font-bold">Accès à Scolia</th>
                <th className="px-5 py-4 font-bold">Directeurs</th>
                <th className="px-5 py-4 font-bold">Listes publiées</th>
                <th className="px-5 py-4 font-bold">Date d&apos;ajout</th>
                <th className="px-5 py-4 font-bold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-blue-50">
              {etablissements.map((ecole) => (
                <tr key={ecole.id} className="transition hover:bg-[#F8FAFF]">
                  <td className="px-5 py-4">
                    <p className="font-bold text-navy">{ecole.name}</p>
                  </td>

                  <td className="px-5 py-4 text-ink">{ecole.city}</td>

                  <td className="px-5 py-4">
                    <span className="inline-flex rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-bold text-brand">
                      {ecole.status}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    {ecole.isActive ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                        Actif
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-red-100 bg-red-50 px-3 py-1 text-xs font-bold text-red-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />
                        Suspendu
                      </span>
                    )}
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-semibold text-navy">
                      {ecole._count.memberships}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="font-semibold text-navy">
                      {ecole._count.lists}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-ink">
                    {new Date(ecole.createdAt).toLocaleDateString("fr-FR")}
                  </td>

                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/etablissements/${ecole.id}`}
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-2 font-bold text-brand transition hover:bg-blue-50 hover:text-brand-dark"
                    >
                      Consulter
                      <span aria-hidden="true">→</span>
                    </Link>
                  </td>
                </tr>
              ))}

              {etablissements.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-14 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                      🏫
                    </div>

                    <p className="mt-4 font-bold text-navy">
                      Aucun établissement trouvé
                    </p>

                    <p className="mt-1 text-sm text-ink">
                      Aucun établissement ne correspond aux critères de
                      recherche sélectionnés.
                    </p>

                    <Link
                      href="/admin/etablissements"
                      className="mt-4 inline-flex rounded-xl border border-blue-100 bg-white px-4 py-2 text-sm font-bold text-brand transition hover:bg-blue-50"
                    >
                      Réinitialiser les filtres
                    </Link>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
