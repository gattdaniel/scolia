import type { Metadata } from "next";
import HeroBackground from "@/app/components/HeroBackground";
import EtablissementBanner from "@/app/components/EtablissementBanner";

export const metadata: Metadata = {
  title: "À propos – Scolia",
  description:
    "Scolia aide les parents à retrouver facilement les listes de fournitures publiées par les établissements.",
};

const etapes = [
  {
    titre: "Recherchez",
    sous: "votre école et votre classe",
    chemins: ["M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14z", "m20 20-4-4"],
  },
  {
    titre: "Consultez la liste",
    sous: "officielle de fournitures",
    chemins: [
      "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z",
      "M14 2v6h6",
      "m9 15 2 2 4-4",
    ],
  },
  {
    titre: "Préparez vos achats",
    sous: "en toute sérénité",
    chemins: [
      "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z",
      "M3 6h18",
      "M16 10a4 4 0 0 1-8 0",
    ],
  },
  {
    titre: "Une rentrée sans stress",
    sous: "pour vos enfants",
    chemins: [
      "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z",
    ],
  },
];

const engagements = [
  {
    titre: "Gratuit pour les familles",
    texte:
      "Consulter une liste ne demande ni compte, ni inscription, ni paiement.",
    chemins: [
      "M20 12v10H4V12",
      "M2 7h20v5H2z",
      "M12 22V7",
      "M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z",
      "M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z",
    ],
  },
  {
    titre: "Des listes vérifiées",
    texte:
      "Chaque liste est publiée par un responsable de l’établissement dont l’identité a été vérifiée.",
    chemins: ["M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z", "m9 12 2 2 4-4"],
  },
  {
    titre: "Pensé pour le téléphone",
    texte:
      "Des pages légères qui s’affichent vite, même avec une connexion limitée.",
    chemins: [
      "M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z",
      "M12 18h.01",
    ],
  },
];

function Icone({
  chemins,
  className,
}: {
  chemins: string[];
  className: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {chemins.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export default function AProposPage() {
  return (
    <main className="relative isolate flex-1">
      <HeroBackground />

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        {/* Présentation */}
        <section className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:items-center">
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
              Découvrir Scolia
            </span>

            <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl lg:text-[2.6rem]">
              Préparer la rentrée scolaire,{" "}
              <span className="text-brand">plus simplement.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-8 text-ink">
              Scolia aide les parents à retrouver facilement les listes de
              fournitures scolaires publiées par les établissements de leurs
              enfants.
            </p>
            <p className="mt-3 max-w-xl text-base leading-8 text-ink">
              Notre objectif : faciliter l’accès à l’information scolaire et
              permettre aux familles de mieux préparer chaque rentrée.
            </p>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-white/85 p-7 shadow-[0_10px_30px_rgba(16,45,99,0.10)] backdrop-blur sm:p-9">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-tint text-brand">
              <Icone
                className="h-7 w-7"
                chemins={[
                  "M22 10 12 5 2 10l10 5 10-5z",
                  "M6 12v5c3 3 9 3 12 0v-5",
                ]}
              />
            </span>
            <h2 className="mt-5 text-xl font-extrabold text-navy">
              Notre mission
            </h2>
            <p className="mt-3 text-sm leading-7 text-ink">
              Rendre les informations relatives aux fournitures scolaires plus
              accessibles, plus claires et plus faciles à consulter pour les
              parents.
            </p>
          </div>
        </section>

        {/* Comment ça marche */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-navy">
            Comment ça marche ?
          </h2>
          <ol className="mt-6 grid gap-y-8 rounded-2xl bg-panel/90 py-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-y-0 lg:divide-x lg:divide-[#D6E3F7]">
            {etapes.map((etape, index) => (
              <li key={etape.titre} className="px-5 text-center">
                <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-tint text-brand">
                  <Icone className="h-7 w-7" chemins={etape.chemins} />
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-brand text-xs font-bold text-white">
                    {index + 1}
                  </span>
                </span>
                <p className="mt-3 font-extrabold text-navy">{etape.titre}</p>
                <p className="font-semibold text-brand">{etape.sous}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Engagements */}
        <section className="mt-16">
          <h2 className="text-2xl font-extrabold text-navy">Nos engagements</h2>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {engagements.map((e) => (
              <li
                key={e.titre}
                className="rounded-2xl border border-blue-100 bg-white/85 p-6 shadow-[0_5px_18px_rgba(16,45,99,0.07)] backdrop-blur"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-tint text-brand">
                  <Icone className="h-5 w-5" chemins={e.chemins} />
                </span>
                <h3 className="mt-4 font-extrabold text-navy">{e.titre}</h3>
                <p className="mt-1 text-sm leading-6 text-ink">{e.texte}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Établissements */}
        <section className="mt-16">
          <EtablissementBanner />
        </section>
      </div>
    </main>
  );
}
