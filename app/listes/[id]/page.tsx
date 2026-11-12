import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import PublishedBadge from "@/app/components/PublishedBadge";
import ShareButton from "@/app/components/ShareButton";
import DownloadButton from "@/app/components/DownloadButton";
import BackButton from "@/app/components/BackButton";

export default function ListePage({ params }: PageProps<"/listes/[id]">) {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4  sm:px-6">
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
      school: { isActive: true },
    },
    include: {
      school: true,
      items: { orderBy: { id: "asc" } },
    },
  });

  if (!liste) notFound();

  const miseAJour = liste.updatedAt.toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const titre = `Liste de fournitures ${liste.className} — ${liste.school.name}`;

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
          <strong className="text-[#102D63]">Année scolaire :</strong>{" "}
          {liste.schoolYear}
          <span className="mx-2 text-slate-300">•</span>
          <strong className="text-[#102D63]">Mise à jour :</strong> {miseAJour}
        </p>
      </div>

      {/* Onglets : seul le premier est actif pour le moment */}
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

      {/* Contenu de l'onglet actif */}
      <div className="p-5 sm:p-7">
        {/* Bandeau d'information */}
        <div className="mb-4 flex items-start gap-3 rounded-lg border border-[#D7E6FF] bg-[#EAF2FF] p-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#1764E8] text-sm font-bold text-white">
            i
          </span>

          <p className="text-xs font-medium leading-relaxed text-[#17468C]">
            Cette liste a été validée par la direction de l&apos;établissement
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
                {liste.items.map((article, index) => {
                  const precedent = liste.items[index - 1];
                  const nouvelleMatiere =
                    article.subject !== precedent?.subject;

                  return (
                    <tr key={article.id}>
                      <td className="px-3 py-3 font-semibold text-[#102D63]">
                        {nouvelleMatiere && article.subject && (
                          <span className="inline-flex items-center gap-2">
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-[#1764E8] text-[10px] font-bold text-[#EAF2FF]">
                              {article.subject[0].toUpperCase()}
                            </span>
                            {article.subject}
                          </span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-[#102D63]">
                        {article.label}
                        {article.isOptional && (
                          <span className="text-slate-500"> (optionnel)</span>
                        )}
                      </td>

                      <td className="px-3 py-3 text-[#526783]">
                        {article.details || "—"}
                      </td>

                      <td className="px-3 py-3 text-right font-semibold text-[#102D63]">
                        {article.quantity}
                      </td>
                    </tr>
                  );
                })}

                {liste.items.length === 0 && (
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

        {/* Actions */}
        <div className="no-print mt-4 flex flex-wrap items-center gap-2 border-t border-[#E7EEF8] pt-4">
          <DownloadButton />

          <ShareButton title={titre} />
        </div>
      </div>
    </article>
  );
}
