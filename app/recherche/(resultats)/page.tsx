import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import PublishedBadge from "@/app/components/PublishedBadge";
import TriSelect from "@/app/components/TriSelect";

type Recherche = Promise<Record<string, string | string[] | undefined>>;

function lire(valeur: string | string[] | undefined) {
  const texte = Array.isArray(valeur) ? valeur[0] : valeur;
  return texte?.trim() ?? "";
}

export default async function RecherchePage({
  searchParams,
}: PageProps<"/recherche">) {
  await connection();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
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
              Rechercher une liste scolaire
            </h1>
            <p className="mt-1 text-sm text-blue-100">
              Trouvez la liste de fournitures de votre enfant en quelques clics.
            </p>
          </div>
        </div>

        <Suspense
          fallback={
            <div className="mt-5 h-24 animate-pulse rounded-xl bg-white/90" />
          }
        >
          <Formulaire searchParams={searchParams} />
        </Suspense>
      </section>

      <Suspense
        fallback={
          <p className="mt-8 text-center text-ink">Recherche en cours…</p>
        }
      >
        <Resultats searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Formulaire({ searchParams }: { searchParams: Recherche }) {
  const params = await searchParams;

  const [villes, ecoles, classes] = await Promise.all([
    prisma.school.findMany({
      where: { isActive: true },
      select: { city: true },
      distinct: ["city"],
      orderBy: { city: "asc" },
    }),

    prisma.school.findMany({
      where: { isActive: true },
      select: { name: true },
      orderBy: { name: "asc" },
    }),

    prisma.schoolClass.findMany({
      where: {
        isActive: true,
        lists: {
          some: {
            status: "PUBLISHED",
            school: {
              is: {
                isActive: true,
              },
            },
          },
        },
      },
      select: {
        name: true,
      },
      distinct: ["name"],
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  const champ =
    "mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm text-navy shadow-sm placeholder:text-slate-500 focus:border-brand focus:outline-none";

  return (
    <form
      action="/recherche"
      className="mt-5 grid items-end gap-3 rounded-xl bg-white p-4 text-[11px] font-semibold text-ink shadow-md sm:grid-cols-2 lg:grid-cols-[1fr_1.6fr_1fr_1fr_auto]"
    >
      <label>
        Ville
        <select
          name="ville"
          defaultValue={lire(params.ville)}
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

      <label>
        Établissement
        <input
          name="q"
          list="liste-ecoles"
          defaultValue={lire(params.q)}
          placeholder="Tous les établissements"
          className={champ}
        />
        <datalist id="liste-ecoles">
          {ecoles.map((e) => (
            <option key={e.name} value={e.name} />
          ))}
        </datalist>
      </label>

      <label>
        Classe
        <select
          name="classe"
          defaultValue={lire(params.classe)}
          className={champ}
        >
          <option value="">Toutes les classes</option>

          {classes.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </label>

      <label>
        Année
        <select
          name="annee"
          defaultValue={lire(params.annee) || "2026-2027"}
          className={champ}
        >
          <option value="2026-2027">2026 – 2027</option>
        </select>
      </label>

      <button
        type="submit"
        className="rounded-xl bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-brand-dark active:scale-[0.98]"
      >
        Rechercher
      </button>
    </form>
  );
}

async function Resultats({ searchParams }: { searchParams: Recherche }) {
  const params = await searchParams;

  const q = lire(params.q);
  const ville = lire(params.ville);
  const classe = lire(params.classe);
  const annee = lire(params.annee) || "2026-2027";

  const tri = ["recent", "ancien", "ecole"].includes(lire(params.tri))
    ? lire(params.tri)
    : "recent";

  const listes = await prisma.supplyList.findMany({
    where: {
      status: "PUBLISHED",
      schoolYear: annee,

      ...(classe
        ? {
            schoolClass: {
              name: {
                contains: classe,
                mode: "insensitive",
              },
            },
          }
        : {}),

      school: {
        is: {
          isActive: true,

          ...(ville ? { city: ville } : {}),

          ...(q
            ? {
                name: {
                  contains: q,
                  mode: "insensitive",
                },
              }
            : {}),
        },
      },
    },

    include: {
      school: true,
      schoolClass: true,
    },

    orderBy:
      tri === "ancien"
        ? { updatedAt: "asc" }
        : tri === "ecole"
          ? { school: { name: "asc" } }
          : { updatedAt: "desc" },
  });

  const filtres: Record<string, string> = {};

  if (q) filtres.q = q;
  if (ville) filtres.ville = ville;
  if (classe) filtres.classe = classe;

  filtres.annee = annee;

  return (
    <section className="mt-8">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <h2 className="text-lg font-extrabold text-navy">
          Résultats de recherche ({listes.length})
        </h2>

        <TriSelect tri={tri} params={filtres} />
      </div>

      {listes.length === 0 ? (
        <div className="rounded-2xl border border-blue-100 bg-white/85 p-8 text-center shadow-sm">
          <p className="font-bold text-navy">Aucune liste trouvée</p>

          <p className="mt-1 text-sm text-ink">
            Aucune liste publiée ne correspond à vos critères de recherche.
          </p>

          <Link
            href="/recherche"
            className="mt-4 inline-block text-sm font-semibold text-brand hover:underline"
          >
            Effacer les filtres
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {listes.map((liste) => (
            <li key={liste.id}>
              <Link
                href={`/listes/${liste.id}`}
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
                      d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                    />
                  </svg>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-navy transition-colors group-hover:text-brand">
                      {liste.school.name}
                    </span>

                    <PublishedBadge />
                  </span>

                  <span className="mt-0.5 block text-sm text-ink">
                    {liste.school.city}
                  </span>

                  <span className="mt-1 block text-xs text-ink/80">
                    Classe :{" "}
                    <span className="font-semibold text-navy">
                      {liste.schoolClass.name}
                    </span>{" "}
                    · Mise à jour :{" "}
                    {liste.updatedAt.toLocaleDateString("fr-FR")}
                  </span>
                </span>

                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-panel text-ink/60 transition-colors group-hover:bg-tint group-hover:text-brand">
                  <span aria-hidden="true" className="text-xl">
                    ›
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
