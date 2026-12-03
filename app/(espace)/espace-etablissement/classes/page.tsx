import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";
import ClasseFormulaire from "./ClasseFormulaire";
import ModifierClasse from "./ModifierClasse";
import DesactiverClasse from "./DesactiverClasse";
import ReactiverClasse from "./ReactiverClasse";

export default async function ClassesPage() {
  const etablissement = await getEtablissementActif();

  const [classesActives, classesDesactivees] = await Promise.all([
    prisma.schoolClass.findMany({
      where: {
        schoolId: etablissement.id,
        isActive: true,
      },
      orderBy: {
        name: "asc",
      },
    }),

    prisma.schoolClass.findMany({
      where: {
        schoolId: etablissement.id,
        isActive: false,
      },
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F4F7FE] px-4 py-8 sm:px-6 lg:px-10">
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

      <div className="mx-auto max-w-6xl space-y-8">
        {/* En-tête */}
        <header>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/70 px-3 py-1.5 text-xs font-bold text-[#0352E6] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
            Gestion pédagogique
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#07124F] sm:text-4xl">
            Mes classes
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#64769A]">
            Organisez les classes de votre établissement et gérez leur
            disponibilité pour la préparation des listes de fournitures.
          </p>
        </header>

        {/* Établissement actif */}
        <section className="overflow-hidden rounded-2xl border border-white/90 bg-white/80 shadow-[0_8px_30px_rgba(39,83,150,0.06)] backdrop-blur-xl">
          <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#8290AA]">
                Établissement actif
              </p>

              <h2 className="mt-2 text-xl font-extrabold text-[#102D63]">
                {etablissement.name}
              </h2>

              <p className="mt-1 text-sm text-[#64769A]">
                {etablissement.city}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <div className="rounded-xl border border-blue-100 bg-[#F4F8FF] px-4 py-3">
                <p className="text-xs font-medium text-[#64769A]">
                  Classes actives
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-[#0352E6]">
                  {classesActives.length}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                <p className="text-xs font-medium text-[#64769A]">
                  Désactivées
                </p>
                <p className="mt-1 text-xl font-extrabold tabular-nums text-[#52658E]">
                  {classesDesactivees.length}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Classes actives */}
        <section>
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-extrabold text-[#102D63]">
                  Classes actives
                </h2>

                <span className="rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                  {classesActives.length}
                </span>
              </div>

              <p className="mt-1 text-sm text-[#64769A]">
                Classes disponibles pour la gestion pédagogique.
              </p>
            </div>

            <ClasseFormulaire />
          </div>

          {classesActives.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-blue-200 bg-white/75 px-6 py-12 text-center shadow-sm backdrop-blur-sm">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E2EEFE] text-2xl text-[#0352E6]">
                ▦
              </div>

              <h3 className="mt-5 text-lg font-extrabold text-[#102D63]">
                Aucune classe active
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#64769A]">
                Ajoutez les classes de votre établissement pour pouvoir
                organiser vos listes de fournitures.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {classesActives.map((classe) => (
                <article
                  key={classe.id}
                  className="group rounded-2xl border border-white/90 bg-white/85 p-5 shadow-[0_5px_20px_rgba(39,83,150,0.05)] backdrop-blur-sm transition duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_12px_28px_rgba(39,83,150,0.10)]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-blue-100 bg-[#EAF2FF] text-lg font-extrabold text-[#0352E6]">
                      {classe.name.charAt(0).toUpperCase()}
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-green-100 bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
                      Active
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold text-[#102D63]">
                    {classe.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#8290AA]">
                    Classe de l&apos;établissement
                  </p>

                  <div className="mt-5 flex flex-wrap gap-2 border-t border-blue-50 pt-4">
                    <ModifierClasse
                      classeId={classe.id}
                      nomActuel={classe.name}
                      niveauActuel={classe.level}
                    />

                    <DesactiverClasse
                      classeId={classe.id}
                      nomClasse={classe.name}
                    />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Classes désactivées */}
        <section className="border-t border-blue-100/80 pt-8">
          <div className="mb-5">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-extrabold text-[#52658E]">
                Classes désactivées
              </h2>

              <span className="rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                {classesDesactivees.length}
              </span>
            </div>

            <p className="mt-1 text-sm text-[#8290AA]">
              Classes conservées dans votre établissement, mais non disponibles
              pour les nouvelles opérations.
            </p>
          </div>

          {classesDesactivees.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-200 bg-white/60 px-6 py-10 text-center">
              <p className="text-sm text-[#8290AA]">
                Aucune classe désactivée pour le moment.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {classesDesactivees.map((classe) => (
                <article
                  key={classe.id}
                  className="rounded-2xl border border-slate-200/90 bg-white/65 p-5 shadow-sm backdrop-blur-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-lg font-extrabold text-slate-500">
                      {classe.name.charAt(0).toUpperCase()}
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-100 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                      Désactivée
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-extrabold text-[#52658E]">
                    {classe.name}
                  </h3>

                  <p className="mt-1 text-xs text-[#8290AA]">
                    Classe conservée dans l&apos;établissement
                  </p>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <ReactiverClasse classeId={classe.id} />
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
