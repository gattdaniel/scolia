import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";
import FormulaireNouvelleListe from "./FormulaireNouvelleListe";

export default async function NouvelleListePage() {
  const etablissement = await getEtablissementActif();

  const dateActuelle = new Date();
  const anneeActuelle = dateActuelle.getFullYear();
  const moisActuel = dateActuelle.getMonth();

  const anneeDebut = moisActuel >= 8 ? anneeActuelle : anneeActuelle - 1;

  const anneeScolaire = `${anneeDebut}-${anneeDebut + 1}`;

  const classes = await prisma.schoolClass.findMany({
    where: {
      schoolId: etablissement.id,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
    },
    orderBy: {
      name: "asc",
    },
  });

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

      <div className="relative mx-auto max-w-7xl space-y-7 px-4 py-7 sm:px-7 sm:py-9 lg:px-8">
        {/* Retour */}
        <Link
          href="/espace-etablissement/listes"
          className="group inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#64769A] transition hover:text-[#0352E6]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/80 bg-white/70 transition group-hover:border-blue-200 group-hover:bg-blue-50">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 transition group-hover:-translate-x-0.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="m15 18-6-6 6-6" />
            </svg>
          </span>
          Retour aux listes
        </Link>

        {/* En-tête */}
        <header className="rounded-3xl border border-white/80 bg-white/65 p-6 shadow-[0_8px_35px_rgba(39,83,150,0.06)] backdrop-blur-xl sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
            <p className="text-xs font-bold tracking-wide text-[#0352E6]">
              ESPACE ÉTABLISSEMENT
            </p>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#07124F] sm:text-3xl">
            Nouvelle liste de fournitures
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#64769A]">
            Préparez la liste de fournitures destinée aux parents de votre
            établissement.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F4F8FF] px-4 py-2.5">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-[#0352E6]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 21h18" />
              <path d="M5 21V7l8-4v18" />
              <path d="M19 21V11l-6-4" />
              <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
            </svg>
            <span className="text-sm font-semibold text-[#193B79]">
              {etablissement.name}
            </span>
          </div>
        </header>

        {/* Formulaire */}
        <section className="max-w-3xl overflow-hidden rounded-3xl border border-white/90 bg-white/85 shadow-[0_6px_28px_rgba(39,83,150,0.07)] backdrop-blur-md">
          <div className="border-b border-blue-50 px-6 py-5 sm:px-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#0352E6]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14" />
                  <path d="M5 12h14" />
                </svg>
              </span>

              <div>
                <h2 className="text-base font-extrabold text-[#07124F]">
                  Informations générales
                </h2>
                <p className="mt-0.5 text-xs text-[#8290AA]">
                  Définissez les informations de votre nouvelle liste.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-6 p-6 sm:p-8">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#193B79]">
                Année scolaire
              </label>

              <div className="flex items-center gap-3 rounded-xl border border-blue-100 bg-[#F4F8FF] px-4 py-3.5">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-[#0352E6]"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="5" width="18" height="16" rx="2" />
                  <path d="M16 3v4M8 3v4M3 11h18" />
                </svg>

                <span className="font-bold text-[#193B79]">
                  {anneeScolaire}
                </span>

                <span className="ml-auto rounded-full bg-blue-100 px-2.5 py-1 text-[10px] font-bold text-[#0352E6]">
                  Automatique
                </span>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-[#8290AA]">
                L&apos;année scolaire est déterminée automatiquement par Scolia.
              </p>
            </div>

            <div className="border-t border-blue-50 pt-6">
              <FormulaireNouvelleListe classes={classes} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
