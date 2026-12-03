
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
    "mt-1 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-3 py-3 text-sm font-medium text-[#193B79] shadow-sm outline-none transition placeholder:text-[#8290AA] focus:border-[#0352E6] focus:bg-white focus:ring-4 focus:ring-blue-100";

  return (
    <main className="relative isolate min-h-full overflow-hidden bg-[#F4F7FE]">
      {/* Arrière-plan Scolia */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background: [
              "radial-gradient(60% 55% at 78% 6%, #FFFFFF 0%, transparent 62%)",
              "radial-gradient(45% 45% at 6% 72%, #CFE2FD 0%, transparent 66%)",
              "radial-gradient(50% 40% at 40% 38%, #DDE9FC 0%, transparent 72%)",
              "linear-gradient(180deg, #E8EEFD 0%, #E3EDFD 60%, #F4F7FE 100%)",
            ].join(", "),
          }}
        />
        <span className="absolute left-[38%] top-[8%] h-28 w-28 rounded-full bg-white/70 blur-2xl" />
        <span className="absolute left-[54%] top-[18%] h-16 w-16 rounded-full bg-white/80 blur-xl" />
        <span className="absolute -bottom-10 -left-16 h-56 w-[40%] rounded-full bg-[#9CC9FD]/60 blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-6xl space-y-7 px-4 py-7 sm:px-6 sm:py-9">
        {/* Retour */}
        <Link
          href="/espaceEtablissement"
          className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-4 py-2 text-sm font-semibold text-[#0352E6] shadow-sm backdrop-blur transition hover:bg-white hover:shadow-md"
        >
          <svg
            className="h-4 w-4"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="m15 18-6-6 6-6" />
            <path d="M20 12H9" />
          </svg>
          Retour à l&apos;espace établissement
        </Link>

        {/* En-tête et recherche */}
        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/65 shadow-[0_8px_35px_rgba(39,83,150,0.07)] backdrop-blur-xl">
          <div className="bg-gradient-to-r from-[#0352E6] to-[#0242BD] p-6 text-white sm:p-8">
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
              </span>

              <div>
                <p className="text-xs font-bold tracking-[0.15em] text-blue-100">
                  ESPACE ÉTABLISSEMENT
                </p>
                <h1 className="mt-1 text-xl font-extrabold sm:text-2xl">
                  Trouver mon établissement
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-blue-100">
                  Recherchez votre établissement pour demander à en devenir le
                  directeur vérifié.
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <form
              action="/espace-etablissement/rejoindre"
              className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1.6fr_auto]"
            >
              <label className="block text-sm font-bold text-[#193B79]">
                Ville
                <select
                  name="ville"
                  defaultValue={ville}
                  className={champ}
                >
                  <option value="">Toutes les villes</option>
                  {villes.map((v) => (
                    <option key={v.city} value={v.city}>
                      {v.city}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block text-sm font-bold text-[#193B79]">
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
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-6 py-3 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] active:scale-[0.98]"
              >
                <svg
                  className="h-4 w-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
                Rechercher
              </button>
            </form>
          </div>
        </section>

        {/* Résultats */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold tracking-[0.12em] text-[#0352E6]">
                CATALOGUE SCOLIA
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-[#07124F]">
                Établissements disponibles
              </h2>
            </div>

            <span className="rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-bold text-[#193B79] shadow-sm">
              {etablissements.length} résultat
              {etablissements.length > 1 ? "s" : ""}
            </span>
          </div>

          {etablissements.length === 0 ? (
            <div className="rounded-3xl border border-white/90 bg-white/80 p-8 text-center shadow-[0_6px_28px_rgba(39,83,150,0.06)] backdrop-blur-md sm:p-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-[#0352E6]">
                <svg
                  className="h-8 w-8"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                  <path d="M8 11h6" />
                </svg>
              </div>

              <h3 className="mt-5 font-extrabold text-[#07124F]">
                Aucun établissement trouvé
              </h3>

              <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#64769A]">
                Vérifiez vos critères de recherche ou proposez l&apos;ajout de
                votre établissement au catalogue Scolia.
              </p>

              <Link
                href="/espaceEtablissement/nouvelle-demande"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#0242BD]"
              >
                Proposer un établissement
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          ) : (
            <ul className="grid gap-3">
              {etablissements.map((etablissement) => (
                <li key={etablissement.id}>
                  <Link
                    href={`/espace-etablissement/rejoindre/${etablissement.id}`}
                    className="group flex items-center gap-4 rounded-2xl border border-white/90 bg-white/85 p-4 shadow-[0_5px_18px_rgba(16,45,99,0.05)] backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-[0_10px_28px_rgba(16,45,99,0.10)] sm:p-5"
                  >
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-blue-100 bg-[#E2EEFE] text-[#0352E6] transition-colors duration-200 group-hover:bg-[#0352E6] group-hover:text-white">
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
                      <span className="block font-bold text-[#102D63] transition-colors group-hover:text-[#0352E6]">
                        {etablissement.name}
                      </span>

                      <span className="mt-1 block text-sm text-[#64769A]">
                        {etablissement.city}
                        {etablissement.type ? ` · ${etablissement.type}` : ""}
                      </span>

                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="m5 12 4 4L19 6" />
                        </svg>
                        Établissement vérifié
                      </span>
                    </span>

                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0F5FF] text-lg text-[#64769A] transition-colors group-hover:bg-[#E2EEFE] group-hover:text-[#0352E6]">
                      <span aria-hidden="true">→</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}