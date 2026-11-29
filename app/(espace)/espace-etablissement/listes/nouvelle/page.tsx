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
    <main className="space-y-8">
      <div>
        <Link
          href="/espace-etablissement/listes"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-[#0352E6]"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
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
          </svg>
          Retour aux listes
        </Link>

        <p className="mt-5 text-sm font-medium text-[#0352E6]">
          Espace établissement
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#102D63]">
          Nouvelle liste de fournitures
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Préparez la liste de fournitures destinée aux parents de votre
          établissement.
        </p>

        <p className="mt-2 text-sm font-semibold text-[#102D63]">
          {etablissement.name}
        </p>
      </div>

      <section className="max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-[#102D63]">
          Informations générales
        </h2>

        <div className="mt-6 space-y-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Année scolaire
            </label>

            <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 font-medium text-[#102D63]">
              {anneeScolaire}
            </div>

            <p className="mt-1 text-xs text-slate-500">
              L&apos;année scolaire est déterminée automatiquement par Scolia.
            </p>
          </div>

          <FormulaireNouvelleListe classes={classes} />
        </div>
      </section>
    </main>
  );
}
