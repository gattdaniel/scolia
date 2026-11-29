import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";
import FiltresListes from "./FiltresListes";

export default async function ListesPage() {
  const etablissement = await getEtablissementActif();

  const listes = await prisma.supplyList.findMany({
    where: {
      schoolId: etablissement.id,
    },
    include: {
      schoolClass: true,
      _count: {
        select: {
          items: true,
        },
      },
    },
    orderBy: [{ createdAt: "desc" }],
  });

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-blue-700">
              {etablissement.name}
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Listes de fournitures
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Consultez et gérez les listes de fournitures de votre
              établissement.
            </p>
          </div>

          <Link
            href="/espace-etablissement/listes/nouvelle"
            className="w-fit rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            + Nouvelle liste
          </Link>
        </div>

        <FiltresListes listes={listes} />
      </div>
    </main>
  );
}
