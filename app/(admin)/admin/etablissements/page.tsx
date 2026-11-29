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
    <div className="space-y-8">
      <div>
        <p className="text-sm font-semibold text-brand">
          Administration / Établissements
        </p>

        <h1 className="mt-2 text-2xl font-extrabold text-navy sm:text-3xl">
          Établissements
        </h1>
        <form
          method="GET"
          className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"
        >
          <div className="grid gap-4 md:grid-cols-[1fr_220px_220px_auto]">
            {/* Recherche */}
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
                className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
              />
            </div>

            {/* Filtre par statut */}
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
                className="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm outline-none focus:border-brand"
              >
                <option value="">Tous les statuts</option>
                <option value="VERIFIED">Vérifié</option>
                <option value="PENDING_VERIFICATION">En attente</option>
                <option value="REJECTED">Rejeté</option>
                <option value="DEMO">Démonstration</option>
              </select>
            </div>

            {/* Filtre par accès */}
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
                className="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm outline-none focus:border-brand"
              >
                <option value="">Tous les accès</option>
                <option value="ACTIF">Actifs</option>
                <option value="SUSPENDU">Suspendus</option>
              </select>
            </div>

            {/* Boutons */}
            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
              >
                Rechercher
              </button>

              <Link
                href="/admin/etablissements"
                className="rounded-xl border border-blue-100 px-4 py-3 text-sm font-semibold text-ink transition hover:bg-panel"
              >
                Effacer
              </Link>
            </div>
          </div>
        </form>
        <p className="mt-2 text-sm text-ink">
          Supervisez les établissements présents sur la plateforme Scolia.
        </p>
      </div>

      <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
        <p className="text-sm text-ink">Nombre total d&apos;établissements</p>

        <p className="mt-2 text-3xl font-extrabold text-navy">
          {etablissements.length}
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-panel text-ink">
              <tr>
                <th className="px-5 py-4 font-semibold">Établissement</th>
                <th className="px-5 py-4 font-semibold">Ville</th>
                <th className="px-5 py-4 font-semibold">Statut</th>
                <th className="px-5 py-4 font-semibold">Accès à Scolia</th>
                <th className="px-5 py-4 font-semibold">Directeurs</th>
                <th className="px-5 py-4 font-semibold">Listes publiées</th>
                <th className="px-5 py-4 font-semibold">Date d&apos;ajout</th>
                <th className="px-5 py-4 font-semibold">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-blue-50">
              {etablissements.map((ecole) => (
                <tr key={ecole.id} className="transition hover:bg-panel/70">
                  <td className="px-5 py-4 font-semibold text-navy">
                    {ecole.name}
                  </td>

                  <td className="px-5 py-4 text-ink">{ecole.city}</td>

                  <td className="px-5 py-4">
                    <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">
                      {ecole.status}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    {ecole.isActive ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        Actif
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
                        Suspendu
                      </span>
                    )}
                  </td>
                  <td className="px-5 py-4 text-ink">
                    {ecole._count.memberships}
                  </td>

                  <td className="px-5 py-4 text-ink">{ecole._count.lists}</td>

                  <td className="px-5 py-4 text-ink">
                    {new Date(ecole.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/etablissements/${ecole.id}`}
                      className="font-semibold text-brand transition hover:text-brand-dark"
                    >
                      Consulter →
                    </Link>
                  </td>
                </tr>
              ))}

              {etablissements.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-ink">
                    Aucun établissement enregistré pour le moment.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
