import Link from "next/link";
import { prisma } from "@/lib/prisma";

type Recherche = Promise<Record<string, string | string[] | undefined>>;

function lire(valeur: string | string[] | undefined) {
  const texte = Array.isArray(valeur) ? valeur[0] : valeur;
  return texte?.trim() ?? "";
}

export default async function RejoindreEtablissement({
  searchParams,
}: {
  searchParams: Recherche;
}) {
  const params = await searchParams;

  const q = lire(params.q);
  const ville = lire(params.ville);

  const [villes, etablissements] = await Promise.all([
    prisma.school.findMany({
      where: {
        status: "VERIFIED",
        isActive: true,
      },
      select: { city: true },
      distinct: ["city"],
      orderBy: { city: "asc" },
    }),

    prisma.school.findMany({
      where: {
        status: "VERIFIED",
        isActive: true,
        ...(q
          ? {
              name: {
                contains: q,
                mode: "insensitive",
              },
            }
          : {}),
        ...(ville ? { city: ville } : {}),
      },
      select: {
        id: true,
        name: true,
        city: true,
        type: true,
      },
      orderBy: { name: "asc" },
    }),
  ]);

  const champ =
    "mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm text-navy shadow-sm placeholder:text-slate-500 focus:border-brand focus:outline-none";

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Link
        href="/espaceEtablissement"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-brand hover:underline"
      >
        ← Retour à l'espace établissement
      </Link>

      <section className="rounded-2xl bg-gradient-to-r from-[#0049C5] to-[#0440A1] p-5 text-white shadow-lg sm:p-7">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white/15">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </span>

          <div>
            <h1 className="text-xl font-extrabold sm:text-2xl">
              Trouver mon établissement
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              Recherchez votre établissement pour demander à en devenir le
              directeur vérifié.
            </p>
          </div>
        </div>

        <form
          action="/espace-etablissement/rejoindre"
          className="mt-5 grid items-end gap-3 rounded-xl bg-white p-4 text-[11px] font-semibold text-ink shadow-md sm:grid-cols-2 lg:grid-cols-[1fr_1.6fr_auto]"
        >
          <label>
            Ville
            <select name="ville" defaultValue={ville} className={champ}>
              <option value="">Toutes les villes</option>
              {villes.map((v) => (
                <option key={v.city} value={v.city}>
                  {v.city}
                </option>
              ))}
            </select>
          </label>

          <label>
            Établissement
            <input
              name="q"
              list="liste-etablissements"
              defaultValue={q}
              placeholder="Nom de votre établissement"
              className={champ}
            />
            <datalist id="liste-etablissements">
              {etablissements.map((e) => (
                <option key={e.id} value={e.name} />
              ))}
            </datalist>
          </label>

          <button
            type="submit"
            className="rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-brand-dark active:scale-[0.98]"
          >
            Rechercher
          </button>
        </form>
      </section>

      <section className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
          <h2 className="text-lg font-extrabold text-navy">
            Établissements disponibles ({etablissements.length})
          </h2>
        </div>

        {etablissements.length === 0 ? (
          <div className="rounded-2xl border border-blue-100 bg-white/85 p-8 text-center shadow-sm">
            <p className="font-bold text-navy">Aucun établissement trouvé</p>

            <p className="mt-1 text-sm text-ink">
              Vérifiez vos critères de recherche ou proposez l'ajout de votre
              établissement au catalogue Scolia.
            </p>

            <Link
              href="/espaceEtablissement/nouvelle-demande"
              className="mt-4 inline-block text-sm font-semibold text-brand hover:underline"
            >
              Proposer un établissement →
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {etablissements.map((etablissement) => (
              <li key={etablissement.id}>
                <Link
                  href={`/espace-etablissement/rejoindre/${etablissement.id}`}
                  className="group flex items-center gap-4 rounded-2xl border border-blue-100 bg-white/90 p-4 shadow-[0_5px_18px_rgba(16,45,99,0.07)] transition-all duration-200 hover:border-blue-300 hover:shadow-md"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-tint text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-white">
                    <svg
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1"
                      />
                    </svg>
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-navy transition-colors group-hover:text-brand">
                      {etablissement.name}
                    </span>

                    <span className="mt-0.5 block text-sm text-ink">
                      {etablissement.city}
                      {etablissement.type ? ` · ${etablissement.type}` : ""}
                    </span>

                    <span className="mt-1 block text-xs font-semibold text-green-700">
                      Établissement vérifié
                    </span>
                  </span>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-panel text-xl text-ink/60 transition-colors group-hover:bg-tint group-hover:text-brand">
                    ›
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
