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
  // Les anciennes propriétés category et pages n'existent plus.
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

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">
      <div className="mx-auto max-w-5xl space-y-8">
        <Link
          href="/espace-etablissement"
          className="inline-flex items-center text-sm font-medium text-blue-700 hover:text-blue-900"
        >
          ← Retour à l&apos;espace établissement
        </Link>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-blue-700">
                Liste de fournitures
              </p>

              <h1 className="mt-2 text-2xl font-bold text-slate-900">
                {liste.schoolClass.name}
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Année scolaire : {liste.schoolYear}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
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
        </div>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Fournitures de la liste
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Consultez, modifiez ou supprimez les fournitures de cette classe.
            </p>
          </div>

          <GestionFournitures
            listId={liste.id}
            fournitures={liste.items}
            matieres={liste.schoolClass.subjects}
            produits={produits}
            categories={categories}
          />
        </section>

        {liste.status === "DRAFT" && (
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-bold text-slate-900">
              Ajouter une fourniture
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Renseignez les informations de la nouvelle fourniture.
            </p>

            <FormulaireAjoutFourniture
              listId={liste.id}
              matieres={liste.schoolClass.subjects}
              produits={produits}
              categories={categories}
            />
          </section>
        )}
      </div>
    </main>
  );
}
