import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";
import FormulaireAjoutFourniture from "./FormulaireAjoutFourniture";
import GestionFournitures from "./GestionFournitures";
import PublicationListe from "./PublicationListe";
import ArchivageListe from "./ArchivageListe";
import RepublicationListe from "./RepublicationListe";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function DetailListePage({ params }: Props) {
  const { id } = await params;
  const listId = Number(id);

  if (!Number.isInteger(listId) || listId <= 0) {
    notFound();
  }

  const etablissement = await getEtablissementActif();

  const liste = await prisma.supplyList.findFirst({
    where: {
      id: listId,
      schoolId: etablissement.id,
    },
    include: {
      schoolClass: {
        include: {
          subjects: {
            where: { isActive: true },
            orderBy: { name: "asc" },
          },
        },
      },
      items: {
        include: {
          subject: true,
          product: {
            include: {
              category: {
                select: {
                  name: true,
                },
              },
              attributes: {
                select: {
                  attributeName: true,
                  valueLabel: true,
                },
              },
            },
          },
          attributes: true,
        },
        orderBy: {
          id: "asc",
        },
      },
    },
  });

  if (!liste) {
    notFound();
  }

  const niveau = liste.schoolClass.level;

  const categories = niveau
    ? await prisma.supplyCategory.findMany({
        where: {
          isActive: true,
          levels: {
            some: {
              level: niveau,
            },
          },
        },
        include: {
          attributes: {
            where: {
              isActive: true,
              levels: {
                some: {
                  level: niveau,
                },
              },
            },
            include: {
              values: {
                where: {
                  isActive: true,
                },
                orderBy: {
                  value: "asc",
                },
              },
            },
            orderBy: {
              name: "asc",
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      })
    : [];

  // Tous les produits actifs du catalogue Scolia.
  const produits = await prisma.product.findMany({
    where: {
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      category: {
        select: {
          name: true,
        },
      },
      attributes: {
        select: {
          attributeName: true,
          valueLabel: true,
        },
      },
    },
    orderBy: [
      {
        category: {
          name: "asc",
        },
      },
      {
        name: "asc",
      },
    ],
  });

  const statut = {
    DRAFT: {
      label: "Brouillon",
      description: "Cette liste est en cours de préparation.",
      style: "border-amber-200 bg-amber-50 text-amber-700",
      point: "bg-amber-500",
    },
    PUBLISHED: {
      label: "Publiée",
      description: "Cette liste est consultable par les parents.",
      style: "border-emerald-200 bg-emerald-50 text-emerald-700",
      point: "bg-emerald-500",
    },
    ARCHIVED: {
      label: "Archivée",
      description: "Cette liste n'est plus visible pour les parents.",
      style: "border-slate-200 bg-slate-100 text-slate-600",
      point: "bg-slate-400",
    },
  }[liste.status];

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
          className="group inline-flex items-center gap-2 text-sm font-semibold text-[#64769A] transition hover:text-[#0352E6]"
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

        {/* En-tête de la liste */}
        <header className="rounded-3xl border border-white/80 bg-white/70 p-6 shadow-[0_8px_35px_rgba(39,83,150,0.06)] backdrop-blur-xl sm:p-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50/90 px-3 py-1.5">
                <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
                <span className="text-xs font-bold tracking-wide text-[#0352E6]">
                  GESTION DES FOURNITURES
                </span>
              </div>

              <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#07124F] sm:text-3xl">
                Classe de {liste.schoolClass.name}
              </h1>

              <p className="mt-2 text-sm text-[#64769A]">
                Année scolaire :{" "}
                <span className="font-bold text-[#193B79]">
                  {liste.schoolYear}
                </span>
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold ${statut.style}`}
                >
                  <span className={`h-2 w-2 rounded-full ${statut.point}`} />
                  {statut.label}
                </span>

                <span className="text-xs text-[#8290AA]">
                  {liste.items.length} fourniture(s) enregistrée(s)
                </span>
              </div>

              <p className="mt-3 text-sm text-[#64769A]">
                {statut.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {liste.status === "DRAFT" && (
                <PublicationListe listeId={liste.id} />
              )}

              {liste.status === "PUBLISHED" && (
                <ArchivageListe listeId={liste.id} />
              )}

              {liste.status === "ARCHIVED" && (
                <RepublicationListe listeId={liste.id} />
              )}
            </div>
          </div>
        </header>

        {/* Fournitures enregistrées */}
        <section className="overflow-hidden rounded-3xl border border-white/90 bg-white/85 shadow-[0_6px_28px_rgba(39,83,150,0.06)] backdrop-blur-md">
          <div className="border-b border-blue-50 px-5 py-5 sm:px-7">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-lg font-extrabold text-[#07124F]">
                  Fournitures de la liste
                </h2>

                <p className="mt-1 text-sm text-[#71809D]">
                  Consultez, modifiez ou supprimez les fournitures de cette
                  classe.
                </p>
              </div>

              <span className="w-fit rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-[#0352E6]">
                {liste.items.length} élément(s)
              </span>
            </div>
          </div>

          <div className="p-5 sm:p-7">
            <GestionFournitures
              listId={liste.id}
              fournitures={liste.items}
              matieres={liste.schoolClass.subjects}
              produits={produits}
              categories={categories}
            />
          </div>
        </section>

        {/* Ajout d'une fourniture */}
        {liste.status === "DRAFT" && (
          <section className="overflow-hidden rounded-3xl border border-white/90 bg-white/85 shadow-[0_6px_28px_rgba(39,83,150,0.06)] backdrop-blur-md">
            <div className="border-b border-blue-50 px-5 py-5 sm:px-7">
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
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </span>

                <div>
                  <h2 className="text-lg font-extrabold text-[#07124F]">
                    Ajouter une fourniture
                  </h2>

                  <p className="mt-1 text-sm text-[#71809D]">
                    Renseignez les informations de la nouvelle fourniture.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-5 sm:p-7">
              <FormulaireAjoutFourniture
                listId={liste.id}
                matieres={liste.schoolClass.subjects}
                produits={produits}
                categories={categories}
              />
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
