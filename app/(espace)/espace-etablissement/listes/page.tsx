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
        {/* En-tête */}
        <header className="flex flex-col justify-between gap-5 rounded-3xl border border-white/80 bg-white/65 p-6 shadow-[0_8px_35px_rgba(39,83,150,0.06)] backdrop-blur-xl sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
              <p className="text-xs font-bold tracking-wide text-[#0352E6]">
                GESTION DES FOURNITURES
              </p>
            </div>

            <p className="mt-4 text-sm font-semibold text-[#52658E]">
              {etablissement.name}
            </p>

            <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-[#07124F] sm:text-3xl">
              Listes de fournitures
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#64769A]">
              Consultez et gérez les listes de fournitures de votre
              établissement.
            </p>
          </div>

          <Link
            href="/espace-etablissement/listes/nouvelle"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3.5 text-sm font-bold text-white shadow-[0_7px_18px_rgba(3,82,230,0.22)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#0242BD] hover:shadow-lg"
          >
            <span className="text-xl leading-none">+</span>
            Nouvelle liste
          </Link>
        </header>

        {/* Liste et filtres */}
        <section className="rounded-3xl border border-white/90 bg-white/75 p-4 shadow-[0_6px_28px_rgba(39,83,150,0.06)] backdrop-blur-md sm:p-6 lg:p-7">
          <FiltresListes listes={listes} />
        </section>
      </div>
    </main>
  );
}
