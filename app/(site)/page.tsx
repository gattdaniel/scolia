import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import HeroBackground from "../components/HeroBackground";
import EtablissementBanner from "../components/EtablissementBanner";
import { connection } from "next/server";

const avantages = [
  {
    titre: "Accès rapide",
    sous: "aux listes",
    chemins: ["M13 2 3 14h9l-1 8 10-12h-9l1-8z"],
  },
  {
    titre: "Listes vérifiées",
    sous: "par l’établissement",
    chemins: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", "m9 12 2 2 4-4"],
  },
  // Texte de la maquette. À remplacer avant le pilote si les notifications n'existent pas encore.
  {
    titre: "Notifications",
    sous: "en temps réel",
    chemins: [
      "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9",
      "M10.3 21a1.94 1.94 0 0 0 3.4 0",
    ],
  },
  {
    titre: "Gain de temps",
    sous: "pour les parents",
    chemins: [
      "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
    ],
  },
];

export default function AccueilPage() {
  return (
    <main className="flex-1">
      <div className="relative isolate">
        <HeroBackground />
        {/* Bloc d'accueil */}
        <section className="mx-auto grid max-w-6xl gap-6 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="lg:pt-4 lg:pb-2">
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

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.12] tracking-tight text-navy lg:text-[2.6rem]">
              Les listes scolaires,
              <br className="hidden sm:block" /> simplement et{" "}
              <span className="text-brand">à l’avance !</span>
            </h1>

            <p className="mt-5 max-w-md text-[1.05rem] leading-relaxed text-ink">
              Trouvez la liste de fournitures de votre enfant par école, classe
              et année scolaire. Évitez les déplacements et préparez la rentrée
              sereinement.
            </p>
          </div>

          <div className="relative hidden min-h-[22rem] lg:block">
            <Image
              src="/images/hero-parents.jpg"
              alt="Une mère et sa fille consultent une liste de fournitures sur une tablette"
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 0px"
              className="object-cover object-top [mask-image:linear-gradient(to_right,transparent,black_35%)]"
            />
          </div>
        </section>

        {/* Recherche rapide */}
        <section className="mx-auto max-w-6xl px-8 pb-10 sm:px-6">
          <div className="flex gap-2 ">
            <span className="inline-flex items-center gap-2 rounded-t-2xl border-b-2 border-brand bg-white px-6 py-3 text-sm font-bold text-brand">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
              Recherche rapide
            </span>
            <button
              type="button"
              disabled
              title="Bientôt disponible"
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-t-2xl bg-[#E4EEFE] px-6 py-3 text-sm font-semibold text-brand"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4"
                aria-hidden="true"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M5 21v-1a7 7 0 0 1 14 0v1" />
              </svg>
              Recherche avancée
            </button>
          </div>

          <Suspense
            fallback={
              <div className="h-32 animate-pulse rounded-2xl rounded-tl-none bg-white shadow-lg" />
            }
          >
            <RechercheRapide />
          </Suspense>
        </section>
      </div>

      {/* Avantages */}
      <section className="mx-auto max-w-6xl px-4  sm:px-6">
        <ul className="grid gap-y-8 rounded-2xl bg-panel py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-[#D6E3F7]">
          {avantages.map((a) => (
            <li key={a.titre} className="px-4 text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-tint text-brand">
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
                  {a.chemins.map((d) => (
                    <path key={d} d={d} />
                  ))}
                </svg>
              </span>
              <p className="mt-3 font-extrabold text-navy">{a.titre}</p>
              <p className="font-semibold text-brand">{a.sous}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Établissements */}
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-6 sm:px-6">
        <EtablissementBanner />
      </section>
    </main>
  );
}

async function RechercheRapide() {
  // Demande à Next.js d'exécuter cette partie à la requête.
  await connection();

  const [villes, classes] = await Promise.all([
    prisma.school.findMany({
      where: { isActive: true },
      select: { city: true },
      distinct: ["city"],
      orderBy: { city: "asc" },
    }),

    prisma.schoolClass.findMany({
      where: {
        isActive: true,
        school: { isActive: true },
        lists: {
          some: { status: "PUBLISHED" },
        },
      },
      select: { name: true },
      distinct: ["name"],
      orderBy: { name: "asc" },
    }),
  ]);

  const champ =
    "w-full rounded-xl border border-blue-100 bg-white px-3 py-3 text-sm text-navy shadow-sm placeholder:text-slate-500 focus:border-brand focus:outline-none";

  return (
    <form
      action="/recherche"
      className="rounded-2xl rounded-tl-none bg-white p-5 shadow-[0_10px_30px_rgba(16,45,99,0.10)] sm:p-6"
    >
      <div className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2.2fr_1fr_1fr_1fr_auto]">
        <label className="relative block">
          <span className="sr-only">Établissement</span>
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            name="q"
            placeholder="Rechercher un établissement…"
            className={`${champ} pl-9`}
          />
        </label>

        <label className="text-[11px] font-semibold text-ink">
          Ville
          <select name="ville" defaultValue="" className={`${champ} mt-1`}>
            <option value="">Toutes les villes</option>
            {villes.map((v) => (
              <option key={v.city} value={v.city}>
                {v.city}
              </option>
            ))}
          </select>
        </label>

        <label className="text-[11px] font-semibold text-ink">
          Classe
          <select name="classe" defaultValue="" className={`${champ} mt-1`}>
            <option value="">Toutes les classes</option>
            {classes.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="text-[11px] font-semibold text-ink">
          Année
          <select
            name="annee"
            defaultValue="2026-2027"
            className={`${champ} mt-1`}
          >
            <option value="2026-2027">2026 – 2027</option>
          </select>
        </label>

        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-7 py-3 text-sm font-bold text-white shadow-md hover:bg-brand-dark"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            className="h-4 w-4"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          Rechercher
        </button>
      </div>
    </form>
  );
}
