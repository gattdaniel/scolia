import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import HeroBackground from "@/app/components/HeroBackground";

export const metadata: Metadata = {
  title: "Établissements – Scolia",
  description:
    "Les établissements présents sur Scolia et leurs listes de fournitures publiées.",
};

export default function EcolesPage() {
  return (
    <main className="relative isolate flex-1">
      <HeroBackground />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-8">
        <header className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-badge px-3.5 py-1.5 text-xs font-semibold text-[#0F35A3]">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="h-3.5 w-3.5"
                aria-hidden="true"
              >
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              Rentrée scolaire 2026 – 2027
            </span>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy sm:text-4xl">
              Établissements <span className="text-brand">scolaires</span>
            </h1>

            <p className="mt-3 max-w-2xl leading-relaxed text-ink">
              Retrouvez les établissements disponibles et consultez les listes
              de fournitures publiées pour chaque classe.
            </p>
          </div>

          <Link
            href="/recherche"
            className="inline-flex shrink-0 items-center gap-2 self-start rounded-xl border border-blue-200 bg-white px-5 py-2.5 text-sm font-bold text-brand shadow-sm hover:bg-blue-50 sm:self-auto"
          >
            Rechercher une liste <span aria-hidden="true">→</span>
          </Link>
        </header>

        <Suspense
          fallback={
            <div className="mt-10 space-y-4">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-28 animate-pulse rounded-2xl bg-white/80"
                />
              ))}
            </div>
          }
        >
          <ListeEcoles />
        </Suspense>
      </div>
    </main>
  );
}

async function ListeEcoles() {
  const ecoles = await prisma.school.findMany({
    where: {
      isActive: true,
    },
    orderBy: {
      name: "asc",
    },
    include: {
      lists: {
        where: {
          status: "PUBLISHED",
        },
        orderBy: [{ schoolYear: "desc" }, { schoolClass: { name: "asc" } }],
        select: {
          id: true,
          schoolYear: true,
          updatedAt: true,
          schoolClass: {
            select: {
              name: true,
            },
          },
        },
      },
    },
  });

  if (ecoles.length === 0) {
    return (
      <div className="mt-10 rounded-2xl border border-blue-100 bg-white/85 px-6 py-12 text-center shadow-sm">
        <p className="font-bold text-navy">Aucun établissement disponible</p>
        <p className="mt-2 text-sm text-ink">
          Les établissements apparaîtront ici dès leur inscription sur Scolia.
        </p>
      </div>
    );
  }

  return (
    <section className="mt-10">
      <h2 className="text-lg font-extrabold text-navy">
        Établissements disponibles ({ecoles.length})
      </h2>

      <ul className="mt-4 space-y-4">
        {ecoles.map((ecole) => {
          const nb = ecole.lists.length;
          const derniere = ecole.lists.reduce<Date | null>(
            (max, l) => (!max || l.updatedAt > max ? l.updatedAt : max),
            null,
          );

          return (
            <li
              key={ecole.id}
              className="rounded-2xl border border-blue-100 bg-white/85 p-5 shadow-[0_5px_18px_rgba(16,45,99,0.07)] backdrop-blur transition hover:border-blue-300 hover:shadow-md sm:p-6"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-4">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-tint text-brand">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-7 w-7"
                      aria-hidden="true"
                    >
                      <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
                      <path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2M10 6h4M10 10h4M10 14h4M10 18h4" />
                    </svg>
                  </span>

                  <div>
                    <h3 className="font-extrabold text-navy">{ecole.name}</h3>

                    <p className="mt-1 flex items-center gap-1.5 text-sm text-ink">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        className="h-4 w-4 text-brand"
                        aria-hidden="true"
                      >
                        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                        <circle cx="12" cy="10" r="2.5" />
                      </svg>
                      {ecole.city}
                    </p>

                    <p className="mt-2 text-xs text-ink/80">
                      {nb === 0
                        ? "Aucune liste publiée"
                        : `${nb} liste${nb > 1 ? "s" : ""} publiée${nb > 1 ? "s" : ""}`}
                      {derniere && (
                        <>
                          {" "}
                          · Mise à jour : {derniere.toLocaleDateString("fr-FR")}
                        </>
                      )}
                    </p>
                  </div>
                </div>

                {nb > 0 && (
                  <div className="space-y-2 sm:min-w-[250px] sm:max-w-md">
                    {ecole.lists.map((liste) => (
                      <Link
                        key={liste.id}
                        href={`/listes/${liste.id}`}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-panel px-4 py-3 transition hover:border-blue-300 hover:bg-tint"
                      >
                        <span>
                          <span className="block text-sm font-bold text-navy">
                            {liste.schoolClass.name}
                          </span>
                          <span className="block text-xs text-ink/80">
                            Année scolaire : {liste.schoolYear}
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className="text-lg font-semibold text-brand transition group-hover:translate-x-1"
                        >
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
