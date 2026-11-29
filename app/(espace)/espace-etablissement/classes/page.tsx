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
    <div className="min-h-screen px-6 py-8 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-sm font-medium text-[#0352E6]">
            Gestion pédagogique
          </p>

          <h1 className="mt-2 text-3xl font-bold text-[#102D63]">
            Mes classes
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Gérez les classes de votre établissement.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <p className="text-sm text-slate-500">Établissement actif</p>

          <h2 className="mt-1 text-xl font-bold text-[#102D63]">
            {etablissement.name}
          </h2>

          <p className="mt-1 text-sm text-slate-500">{etablissement.city}</p>
        </div>

        {/* Classes actives */}
        <section className="mb-12">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-[#102D63]">
                Classes actives
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                {classesActives.length} classe(s) active(s)
              </p>
            </div>

            <ClasseFormulaire />
          </div>

          {classesActives.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E2EEFE] text-2xl text-[#0352E6]">
                ▦
              </div>

              <h3 className="mt-5 text-lg font-bold text-[#102D63]">
                Aucune classe active
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                Ajoutez les classes de votre établissement pour pouvoir
                organiser vos listes de fournitures.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {classesActives.map((classe) => (
                <div
                  key={classe.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0352E6] hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E2EEFE] text-lg font-bold text-[#0352E6]">
                      {classe.name.charAt(0).toUpperCase()}
                    </div>

                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                      Active
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#102D63]">
                    {classe.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Classe de l&apos;établissement
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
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
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Classes désactivées */}
        <section>
          <div className="mb-6">
            <h2 className="text-xl font-bold text-[#102D63]">
              Classes désactivées
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {classesDesactivees.length} classe(s) désactivée(s)
            </p>
          </div>

          {classesDesactivees.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <p className="text-sm text-slate-500">
                Aucune classe désactivée pour le moment.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {classesDesactivees.map((classe) => (
                <div
                  key={classe.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-lg font-bold text-slate-500">
                      {classe.name.charAt(0).toUpperCase()}
                    </div>

                    <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                      Désactivée
                    </span>
                  </div>

                  <h3 className="mt-5 text-lg font-bold text-[#102D63]">
                    {classe.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-500">
                    Classe conservée dans l&apos;établissement
                  </p>

                  <div className="mt-4">
                    <ReactiverClasse classeId={classe.id} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
