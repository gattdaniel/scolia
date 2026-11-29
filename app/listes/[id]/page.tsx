import { Suspense } from "react";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";

import PublishedBadge from "@/app/components/PublishedBadge";
import ShareButton from "@/app/components/ShareButton";
import DownloadButton from "@/app/components/DownloadButton";
import BackButton from "@/app/components/BackButton";

import CompositionPack from "./CompositionPack";

export default function ListePage({ params }: PageProps<"/listes/[id]">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 sm:px-6">
      <BackButton />

      <Suspense
        fallback={
          <div className="animate-pulse rounded-xl border border-blue-100 bg-white p-6">
            <div className="h-6 w-1/2 rounded bg-slate-200" />
            <div className="mt-5 h-32 rounded bg-slate-100" />
          </div>
        }
      >
        <ListeContenu params={params} />
      </Suspense>
    </main>
  );
}

async function ListeContenu({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const numero = Number(id);

  if (!Number.isInteger(numero) || numero <= 0 || numero > 2147483647) {
    notFound();
  }

  const liste = await prisma.supplyList.findFirst({
    where: {
      id: numero,
      status: "PUBLISHED",
      school: {
        isActive: true,
      },
    },
    include: {
      school: true,
      schoolClass: true,
      items: {
        include: {
          subject: true,
          attributes: true,

          product: {
            select: {
              id: true,
              name: true,
              isActive: true,
              marginRate: true,
              category: {
                select: {
                  isActive: true,
                },
              },
              purchaseItems: {
                where: {
                  purchase: {
                    status: "COMPLETED",
                  },
                  unitLandedCost: {
                    not: null,
                  },
                },
                orderBy: {
                  purchase: {
                    purchaseDate: "desc",
                  },
                },
                take: 1,
              },
            },
          },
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

  const parametresCommerciaux = await prisma.commercialSettings.findUnique({
    where: {
      id: 1,
    },
  });

  const margeParDefaut = Number(parametresCommerciaux?.defaultMarginRate ?? 20);

  const miseAJour = liste.updatedAt.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const titre = `Liste de fournitures ${liste.schoolClass.name} — ${liste.school.name}`;

  const articlesTries = [...liste.items].sort((a, b) => {
    const matiereA = a.subject?.name ?? "";
    const matiereB = b.subject?.name ?? "";

    const comparaison = matiereA.localeCompare(matiereB, "fr", {
      sensitivity: "base",
    });

    return comparaison !== 0 ? comparaison : a.id - b.id;
  });

  const fournituresPourPack = articlesTries.map((article) => {
    const produit =
      article.product?.isActive && article.product.category.isActive
        ? article.product
        : null;

    const dernierAchat = produit?.purchaseItems[0];

    let prixVente: number | null = null;

    if (produit && dernierAchat?.unitLandedCost != null) {
      const coutRevient = Number(dernierAchat.unitLandedCost);
      const marge = Number(produit.marginRate ?? margeParDefaut);

      prixVente = Math.round(coutRevient * (1 + marge / 100));
    }

    return {
      id: article.id,
      label: article.label,
      details: article.details,
      quantity: article.quantity,
      isOptional: article.isOptional,
      productName: produit?.name ?? null,
      prixUnitaire: prixVente,
    };
  });

  return (
    <article
      id="liste-a-imprimer"
      className="overflow-hidden rounded-xl border border-[#DCE7F7] bg-white shadow-[0_5px_18px_rgba(16,45,99,0.07)]"
    >
      {/* Informations de l'établissement */}
      <div className="px-5 pt-5 sm:px-7">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#102D63] sm:text-2xl">
              {liste.school.name}
            </h1>

            <p className="mt-1 flex items-center gap-1.5 text-xs text-[#526783]">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-3.5 w-3.5 text-[#1764E8]"
                aria-hidden="true"
              >
                <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>

              {liste.school.city}
            </p>
          </div>

          <PublishedBadge />
        </div>

        <p className="mt-3 text-xs text-[#526783]">
          <strong className="text-[#102D63]">Classe :</strong>{" "}
          {liste.schoolClass.name}
          <span className="mx-2 text-slate-300">•</span>
          <strong className="text-[#102D63]">Année scolaire :</strong>{" "}
          {liste.schoolYear}
          <span className="mx-2 text-slate-300">•</span>
          <strong className="text-[#102D63]">Mise à jour :</strong> {miseAJour}
        </p>
      </div>

      {/* Onglets */}
      <div className="no-print mt-5 flex border-b border-[#DCE7F7] px-5 sm:px-7">
        <span className="border-b-2 border-[#1764E8] px-4 pb-3 text-xs font-bold text-[#1764E8]">
          Liste des fournitures
        </span>

        <span className="px-4 pb-3 text-xs font-medium text-[#526783]">
          Informations générales
        </span>

        <span className="px-4 pb-3 text-xs font-medium text-[#526783]">
          Historique
        </span>
      </div>

      {/* Contenu */}
      <div className="p-5 sm:p-7">
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-[#D7E6FF] bg-[#EAF2FF] p-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1764E8] text-sm font-bold text-white">
            i
          </span>

          <p className="text-xs font-medium leading-relaxed text-[#17468C]">
            Cette liste a été publiée par la direction de l&apos;établissement
            pour l&apos;année scolaire {liste.schoolYear}.
          </p>
        </div>

        {/* Tableau des fournitures */}
        <div className="overflow-hidden rounded-lg border border-[#E1EAF7]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[550px] border-collapse text-left text-xs">
              <thead>
                <tr className="bg-[#F3F6FC] text-[11px] font-bold text-[#102D63]">
                  <th className="px-3 py-3">Matière</th>
                  <th className="px-3 py-3">Fourniture</th>
                  <th className="px-3 py-3">Caractéristiques</th>
                  <th className="px-3 py-3 text-right">Quantité</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#E7EEF8]">
                {articlesTries.map((article) => {
                  const nomMatiere = article.subject?.name ?? null;

                  return (
                    <tr key={article.id}>
                      <td className="px-3 py-3 font-semibold text-[#102D63]">
                        {nomMatiere ? (
                          <span className="inline-flex items-center gap-2">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#1764E8] text-[10px] font-bold text-white">
                              {nomMatiere.charAt(0).toUpperCase()}
                            </span>
                            {nomMatiere}
                          </span>
                        ) : (
                          "Non précisée"
                        )}
                      </td>

                      <td className="px-3 py-3 text-[#102D63]">
                        <p className="font-medium">{article.label}</p>

                        {article.isOptional && (
                          <span className="text-slate-500">(optionnel)</span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-[#526783]">
                        <div className="space-y-2">
                          {article.details && <p>{article.details}</p>}

                          {article.attributes.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {article.attributes.map((attribute) => (
                                <span
                                  key={attribute.attributeId}
                                  className="rounded-md bg-[#F0F4FA] px-2 py-1 text-[11px] text-[#526783]"
                                >
                                  {attribute.valueLabel}
                                </span>
                              ))}
                            </div>
                          )}

                          {!article.details &&
                            article.attributes.length === 0 && <span>—</span>}
                        </div>
                      </td>

                      <td className="px-3 py-3 text-right font-semibold text-[#102D63]">
                        {article.quantity}
                      </td>
                    </tr>
                  );
                })}

                {articlesTries.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-3 py-8 text-center text-slate-500"
                    >
                      Aucune fourniture n&apos;a encore été ajoutée à cette
                      liste.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Date de mise à jour */}
        <p className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[#1764E8]">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#EAF2FF] text-[10px]">
            ✓
          </span>
          Liste mise à jour le {miseAJour}
        </p>

        {/* Composition du pack */}
        <CompositionPack
          key={liste.id}
          listId={liste.id}
          fournitures={fournituresPourPack}
        />

        {/* Actions */}
        <div className="no-print mt-4 flex flex-wrap items-center gap-2 border-t border-[#E7EEF8] pt-4">
          <DownloadButton />
          <ShareButton title={titre} />
        </div>
      </div>
    </article>
  );
}
