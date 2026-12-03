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
      couleur: "bg-blue-100 text-[#0352E6]",
    },
    {
      titre: "Matières actives",
      valeur: matieresActives,
      detail: "Dans vos différentes classes",
      icone: "▧",
      couleur: "bg-indigo-100 text-indigo-600",
    },
    {
      titre: "Listes publiées",
      valeur: listesPubliees,
      detail: "Disponibles pour les parents",
      icone: "✓",
      couleur: "bg-emerald-100 text-emerald-600",
    },
    {
      titre: "Listes en brouillon",
      valeur: listesBrouillon,
      detail: "En cours de préparation",
      icone: "◷",
      couleur: "bg-amber-100 text-amber-600",
    },
  ];

  return (
    <main className="relative isolate min-h-full overflow-hidden bg-[#F4F7FE]">
      {/* Arrière-plan inspiré de la page d'accueil */}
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

      <div className="relative mx-auto max-w-7xl space-y-8 px-4 py-7 sm:px-7 sm:py-9 lg:px-8">
        {/* En-tête */}
        <header className="flex flex-col justify-between gap-5 rounded-3xl border border-white/80 bg-white/65 p-6 shadow-[0_8px_35px_rgba(39,83,150,0.06)] backdrop-blur-xl sm:flex-row sm:items-center sm:p-8">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-3 py-1.5">
              <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
              <p className="text-xs font-bold tracking-wide text-[#0352E6]">
                ESPACE ÉTABLISSEMENT
              </p>
            </div>

            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#07124F] sm:text-3xl">
              Tableau de bord
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#52658E]">
              Bienvenue dans votre espace de gestion,
              <span className="font-semibold text-[#193B79]">
                {" "}
                {etablissement.name}
              </span>
              .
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

        {/* Statistiques */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#07124F]">
                Vue d&apos;ensemble
              </h2>
              <p className="mt-1 text-xs text-[#64769A]">
                Les indicateurs de votre établissement
              </p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statistiques.map((stat) => (
              <article
                key={stat.titre}
                className="group rounded-2xl border border-white/90 bg-white/85 p-5 shadow-[0_5px_24px_rgba(39,83,150,0.06)] backdrop-blur-md transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-[0_12px_30px_rgba(39,83,150,0.10)]"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-[#64769A]">
                    {stat.titre}
                  </p>

                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xl ${stat.couleur}`}
                  >
                    {stat.icone}
                  </span>
                </div>

                <p className="mt-5 text-3xl font-extrabold tracking-tight text-[#07124F]">
                  {stat.valeur.toString().padStart(2, "0")}
                </p>

                <p className="mt-1.5 text-xs leading-relaxed text-[#7A8AA8]">
                  {stat.detail}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Progression et actions */}
        <section className="grid gap-6 xl:grid-cols-3">
          {/* Progression par classe */}
          <div className="rounded-3xl border border-white/90 bg-white/85 p-5 shadow-[0_6px_28px_rgba(39,83,150,0.06)] backdrop-blur-md sm:p-7 xl:col-span-2">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
              <div>
                <h2 className="text-lg font-extrabold text-[#07124F]">
                  État des listes par classe
                </h2>

                <p className="mt-1 text-sm text-[#71809D]">
                  Suivez la préparation des fournitures de chaque classe.
                </p>
              </div>

              <span className="inline-flex w-fit items-center rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#0352E6]">
                {listesParClasse.length} classe(s)
              </span>
            </div>

            {listesParClasse.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-blue-200 bg-[#F7FAFF] px-5 py-10 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-100 text-2xl text-[#0352E6]">
                  ▤
                </span>

                <p className="mt-4 text-sm font-bold text-[#193B79]">
                  Aucune classe active
                </p>

                <p className="mt-1 text-sm text-[#71809D]">
                  Ajoutez vos classes pour commencer à préparer les listes.
                </p>

                <Link
                  href="/espace-etablissement/classes"
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0352E6] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#0242BD]"
                >
                  Ajouter une classe
                  <span>→</span>
                </Link>
              </div>
            ) : (
              <div className="mt-8 space-y-7">
                {listesParClasse.map((classe) => {
                  const liste = classe.lists[0];
                  const totalMatieres = classe.subjects.length;
                  const totalFournitures = liste?._count.items ?? 0;
                  const progression = liste?.status === "PUBLISHED" ? 100 : 0;

                  return (
                    <div key={classe.id}>
                      <div className="mb-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div>
                          <p className="text-sm font-bold text-[#193B79]">
                            Classe de {classe.name}
                          </p>
                          <p className="mt-1 text-xs text-[#8290AA]">
                            {totalMatieres} matière(s) · {totalFournitures}{" "}
                            fourniture(s)
                          </p>
                        </div>

                        <span
                          className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                            liste?.status === "PUBLISHED"
                              ? "bg-emerald-50 text-emerald-700"
                              : liste?.status === "DRAFT"
                                ? "bg-amber-50 text-amber-700"
                                : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {liste
                            ? liste.status === "PUBLISHED"
                              ? "Publiée"
                              : liste.status === "DRAFT"
                                ? "En préparation"
                                : "Archivée"
                            : "Non créée"}
                        </span>
                      </div>

                      <div className="h-2.5 overflow-hidden rounded-full bg-[#EAF0FA]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            progression === 100
                              ? "bg-emerald-500"
                              : "bg-gradient-to-r from-[#0352E6] to-[#6BA8FF]"
                          }`}
                          style={{ width: `${progression}%` }}
                        />
                      </div>

                      <div className="mt-2 flex justify-between text-xs text-[#8290AA]">
                        <span>
                          {liste
                            ? liste.status === "PUBLISHED"
                              ? "Liste publiée"
                              : liste.status === "DRAFT"
                                ? "Liste en préparation"
                                : "Liste archivée"
                            : "Aucune liste créée"}
                        </span>
                        <span className="font-semibold text-[#52658E]">
                          {progression}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Actions rapides */}
          <div className="rounded-3xl border border-white/90 bg-white/85 p-5 shadow-[0_6px_28px_rgba(39,83,150,0.06)] backdrop-blur-md sm:p-7">
            <h2 className="text-lg font-extrabold text-[#07124F]">
              Actions rapides
            </h2>

            <p className="mt-1 text-sm text-[#71809D]">
              Accédez directement aux fonctionnalités.
            </p>

            <div className="mt-6 space-y-3">
              <Link
                href="/espace-etablissement/listes/nouvelle"
                className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-white p-3.5 transition duration-200 hover:border-blue-300 hover:bg-[#F4F8FF]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl text-[#0352E6] transition group-hover:bg-blue-100">
                  +
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#193B79]">
                    Créer une liste
                  </span>
                  <span className="mt-1 block text-xs text-[#8290AA]">
                    Ajouter une nouvelle liste
                  </span>
                </span>
                <span className="ml-auto text-lg text-[#A1B1CC] transition group-hover:translate-x-1 group-hover:text-[#0352E6]">
                  →
                </span>
              </Link>

              <Link
                href="/espace-etablissement/classes"
                className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-white p-3.5 transition duration-200 hover:border-blue-300 hover:bg-[#F4F8FF]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-xl text-indigo-600 transition group-hover:bg-indigo-100">
                  ▤
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#193B79]">
                    Gérer les classes
                  </span>
                  <span className="mt-1 block text-xs text-[#8290AA]">
                    Consulter vos classes
                  </span>
                </span>
                <span className="ml-auto text-lg text-[#A1B1CC] transition group-hover:translate-x-1 group-hover:text-[#0352E6]">
                  →
                </span>
              </Link>

              <Link
                href="/espace-etablissement/matieres"
                className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-white p-3.5 transition duration-200 hover:border-blue-300 hover:bg-[#F4F8FF]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-xl text-violet-600 transition group-hover:bg-violet-100">
                  ▧
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#193B79]">
                    Gérer les matières
                  </span>
                  <span className="mt-1 block text-xs text-[#8290AA]">
                    Organiser les matières par classe
                  </span>
                </span>
                <span className="ml-auto text-lg text-[#A1B1CC] transition group-hover:translate-x-1 group-hover:text-[#0352E6]">
                  →
                </span>
              </Link>

              <Link
                href="/espace-etablissement/listes"
                className="group flex items-center gap-3 rounded-2xl border border-blue-100 bg-white p-3.5 transition duration-200 hover:border-blue-300 hover:bg-[#F4F8FF]"
              >
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-xl text-sky-600 transition group-hover:bg-sky-100">
                  ▣
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-[#193B79]">
                    Consulter les listes
                  </span>
                  <span className="mt-1 block text-xs text-[#8290AA]">
                    Gérer les listes de fournitures
                  </span>
                </span>
                <span className="ml-auto text-lg text-[#A1B1CC] transition group-hover:translate-x-1 group-hover:text-[#0352E6]">
                  →
                </span>
              </Link>
            </div>
          </div>
        </section>

        {/* Information */}
        <section className="relative overflow-hidden rounded-3xl border border-blue-200/70 bg-gradient-to-r from-[#E5F0FF] via-white/90 to-[#EDF4FF] p-5 shadow-[0_5px_24px_rgba(39,83,150,0.05)] sm:p-6">
          <div className="absolute -right-8 -top-12 h-36 w-36 rounded-full bg-blue-200/30 blur-2xl" />

          <div className="relative flex items-start gap-4">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-xl text-[#0352E6] shadow-sm">
              ⓘ
            </span>

            <div>
              <h3 className="text-sm font-extrabold text-[#193B79]">
                Gestion des listes de fournitures
              </h3>

              <p className="mt-1.5 max-w-4xl text-sm leading-relaxed text-[#64769A]">
                Les listes sont préparées et publiées par votre établissement.
                Une fois publiées, elles deviennent consultables par les parents
                sur Scolia.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
