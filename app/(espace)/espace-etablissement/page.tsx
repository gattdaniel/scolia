import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";

export default async function EspaceEtablissementPage() {
  const etablissement = await getEtablissementActif();

  const [
    classesActives,
    matieresActives,
    listesPubliees,
    listesBrouillon,
    listesParClasse,
  ] = await Promise.all([
    prisma.schoolClass.count({
      where: {
        schoolId: etablissement.id,
        isActive: true,
      },
    }),

    prisma.subject.count({
      where: {
        isActive: true,
        schoolClass: {
          schoolId: etablissement.id,
          isActive: true,
        },
      },
    }),

    prisma.supplyList.count({
      where: {
        schoolId: etablissement.id,
        status: "PUBLISHED",
      },
    }),

    prisma.supplyList.count({
      where: {
        schoolId: etablissement.id,
        status: "DRAFT",
      },
    }),

    prisma.schoolClass.findMany({
      where: {
        schoolId: etablissement.id,
        isActive: true,
      },
      include: {
        subjects: {
          where: { isActive: true },
          select: { id: true },
        },
        lists: {
          orderBy: {
            createdAt: "desc",
          },
          take: 1,
          include: {
            _count: {
              select: {
                items: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  const statistiques = [
    {
      titre: "Classes actives",
      valeur: classesActives,
      detail: "Classes enregistrées dans votre établissement",
      icone: "▤",
    },
    {
      titre: "Matières actives",
      valeur: matieresActives,
      detail: "Dans vos différentes classes",
      icone: "▧",
    },
    {
      titre: "Listes publiées",
      valeur: listesPubliees,
      detail: "Disponibles pour les parents",
      icone: "✓",
    },
    {
      titre: "Listes en brouillon",
      valeur: listesBrouillon,
      detail: "En cours de préparation",
      icone: "◷",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-6 sm:p-8">
      {/* En-tête */}
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-[#1764E8]">
            Espace établissement
          </p>

          <h1 className="mt-1 text-2xl font-extrabold text-[#102D63] sm:text-3xl">
            Tableau de bord
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Bienvenue dans l&apos;espace de gestion de {etablissement.name}.
          </p>
        </div>

        <Link
          href="/espace-etablissement/listes/nouvelle"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1764E8] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700"
        >
          <span className="text-lg">+</span>
          Nouvelle liste
        </Link>
      </header>

      {/* Statistiques réelles */}
      <section>
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {statistiques.map((stat) => (
            <article
              key={stat.titre}
              className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {stat.titre}
                </p>

                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-[#1764E8]">
                  {stat.icone}
                </span>
              </div>

              <p className="mt-4 text-3xl font-extrabold text-[#102D63]">
                {stat.valeur.toString().padStart(2, "0")}
              </p>

              <p className="mt-1 text-xs text-slate-500">{stat.detail}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Progression par classe */}
      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm xl:col-span-2">
          <div>
            <h2 className="text-lg font-bold text-[#102D63]">
              État des listes par classe
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Suivez la préparation des fournitures de chaque classe.
            </p>
          </div>

          {listesParClasse.length === 0 ? (
            <div className="mt-8 rounded-xl bg-slate-50 p-6 text-center">
              <p className="text-sm text-slate-500">
                Aucune classe active enregistrée.
              </p>

              <Link
                href="/espace-etablissement/classes"
                className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Ajouter une classe →
              </Link>
            </div>
          ) : (
            <div className="mt-7 space-y-6">
              {listesParClasse.map((classe) => {
                const liste = classe.lists[0];
                const totalMatieres = classe.subjects.length;
                const totalFournitures = liste?._count.items ?? 0;

                const progression = liste?.status === "PUBLISHED" ? 100 : 0;

                return (
                  <div key={classe.id}>
                    <div className="mb-2 flex flex-col justify-between gap-1 sm:flex-row sm:items-center">
                      <span className="text-sm font-semibold text-[#102D63]">
                        Classe de {classe.name}
                      </span>

                      <span className="text-xs font-medium text-slate-500">
                        {totalMatieres} matière(s) · {totalFournitures}{" "}
                        fourniture(s)
                      </span>
                    </div>

                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full transition-all ${
                          progression === 100 ? "bg-green-500" : "bg-[#1764E8]"
                        }`}
                        style={{ width: `${progression}%` }}
                      />
                    </div>

                    <div className="mt-1 flex justify-between text-xs text-slate-400">
                      <span>
                        {liste
                          ? liste.status === "PUBLISHED"
                            ? "Liste publiée"
                            : liste.status === "DRAFT"
                              ? "Liste en préparation"
                              : "Liste archivée"
                          : "Aucune liste créée"}
                      </span>

                      <span>{progression}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Actions rapides */}
        <div className="rounded-2xl border border-blue-100 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-[#102D63]">Actions rapides</h2>

          <p className="mt-1 text-sm text-slate-500">
            Gérez rapidement votre établissement.
          </p>

          <div className="mt-6 space-y-3">
            <Link
              href="/espace-etablissement/listes/nouvelle"
              className="flex items-center gap-3 rounded-xl border border-blue-100 p-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-lg text-[#1764E8]">
                +
              </span>

              <span>
                <span className="block text-sm font-bold text-[#102D63]">
                  Créer une liste
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Ajouter une nouvelle liste
                </span>
              </span>
            </Link>

            <Link
              href="/espace-etablissement/classes"
              className="flex items-center gap-3 rounded-xl border border-blue-100 p-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-lg text-[#1764E8]">
                ▤
              </span>

              <span>
                <span className="block text-sm font-bold text-[#102D63]">
                  Gérer les classes
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Consulter vos classes
                </span>
              </span>
            </Link>

            <Link
              href="/espace-etablissement/matieres"
              className="flex items-center gap-3 rounded-xl border border-blue-100 p-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-lg text-[#1764E8]">
                ▧
              </span>

              <span>
                <span className="block text-sm font-bold text-[#102D63]">
                  Gérer les matières
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Organiser les matières par classe
                </span>
              </span>
            </Link>

            <Link
              href="/espace-etablissement/listes"
              className="flex items-center gap-3 rounded-xl border border-blue-100 p-4 transition hover:border-blue-300 hover:bg-blue-50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-lg text-[#1764E8]">
                ▣
              </span>

              <span>
                <span className="block text-sm font-bold text-[#102D63]">
                  Consulter les listes
                </span>

                <span className="mt-1 block text-xs text-slate-500">
                  Gérer les listes de fournitures
                </span>
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Information */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50/70 p-5">
        <div className="flex items-start gap-3">
          <span className="text-xl text-[#1764E8]">ⓘ</span>

          <div>
            <h3 className="text-sm font-bold text-[#102D63]">
              Gestion des listes de fournitures
            </h3>

            <p className="mt-1 text-sm leading-relaxed text-slate-600">
              Les listes sont préparées et publiées par votre établissement. Une
              fois publiées, elles deviennent consultables par les parents sur
              Scolia.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
