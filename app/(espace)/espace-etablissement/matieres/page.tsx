import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";
import GestionMatieres from "./GestionMatieres";

export default async function MatieresPage() {
  const etablissement = await getEtablissementActif();

  const classes = await prisma.schoolClass.findMany({
    where: {
      schoolId: etablissement.id,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      subjects: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
      },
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
        {/* En-tête */}
        <header className="rounded-3xl border border-white/80 bg-white/65 p-6 shadow-[0_8px_35px_rgba(39,83,150,0.06)] backdrop-blur-xl sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-3 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
            <span className="text-xs font-bold tracking-wide text-[#0352E6]">
              ESPACE ÉTABLISSEMENT
            </span>
          </div>

          <div className="mt-4 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-[#07124F] sm:text-3xl">
                Mes matières
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#64769A]">
                Gérez les matières associées aux différentes classes de votre
                établissement.
              </p>

              <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-blue-100 bg-[#F4F8FF] px-4 py-2.5">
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
            </div>

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-[#0352E6]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-8 w-8"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.6}
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                <path d="M8 7h8M8 11h8" />
              </svg>
            </div>
          </div>
        </header>

        {/* Gestion des matières */}
        <section className="overflow-hidden rounded-3xl border border-white/90 bg-white/80 p-5 shadow-[0_6px_28px_rgba(39,83,150,0.06)] backdrop-blur-md sm:p-7">
          <div className="mb-6">
            <h2 className="text-lg font-extrabold text-[#07124F]">
              Organisation des matières
            </h2>

            <p className="mt-1 text-sm text-[#71809D]">
              Retrouvez vos classes et gérez les matières de chacune
              d&apos;elles.
            </p>
          </div>

          <GestionMatieres classes={classes} />
        </section>
      </div>
    </main>
  );
}
