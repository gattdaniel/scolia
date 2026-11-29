"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

type Liste = {
  id: number;
  schoolYear: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  createdAt: Date;
  schoolClass: {
    name: string;
  };
  _count: {
    items: number;
  };
};

type Props = {
  listes: Liste[];
};

type StatutFiltre = "ALL" | "DRAFT" | "PUBLISHED" | "ARCHIVED";
type OrdreTri = "RECENT" | "ANCIEN";

const filtres: { label: string; value: StatutFiltre }[] = [
  { label: "Toutes", value: "ALL" },
  { label: "Brouillons", value: "DRAFT" },
  { label: "Publiées", value: "PUBLISHED" },
  { label: "Archivées", value: "ARCHIVED" },
];

export default function FiltresListes({ listes }: Props) {
  const [filtreActif, setFiltreActif] = useState<StatutFiltre>("ALL");
  const [recherche, setRecherche] = useState("");
  const [anneeSelectionnee, setAnneeSelectionnee] = useState("ALL");
  const [ordreTri, setOrdreTri] = useState<OrdreTri>("RECENT");

  const anneesScolaires = useMemo(
    () =>
      Array.from(new Set(listes.map((liste) => liste.schoolYear))).sort(
        (a, b) => b.localeCompare(a),
      ),
    [listes],
  );

  const listesFiltrees = listes
    .filter((liste) => {
      const correspondStatut =
        filtreActif === "ALL" || liste.status === filtreActif;

      const correspondClasse = liste.schoolClass.name
        .toLowerCase()
        .includes(recherche.trim().toLowerCase());

      const correspondAnnee =
        anneeSelectionnee === "ALL" || liste.schoolYear === anneeSelectionnee;

      return correspondStatut && correspondClasse && correspondAnnee;
    })
    .sort((a, b) => {
      const difference =
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();

      return ordreTri === "RECENT" ? -difference : difference;
    });

  return (
    <div className="space-y-5">
      {/* Recherche et filtres complémentaires */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label
            htmlFor="recherche-classe"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Rechercher une classe
          </label>

          <div className="relative">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>

            <input
              id="recherche-classe"
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              placeholder="Ex. : 6e, CM2, Terminale..."
              className="w-full rounded-lg border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="filtre-annee"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Année scolaire
          </label>

          <select
            id="filtre-annee"
            value={anneeSelectionnee}
            onChange={(e) => setAnneeSelectionnee(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="ALL">Toutes les années</option>

            {anneesScolaires.map((annee) => (
              <option key={annee} value={annee}>
                {annee}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="ordre-tri"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Trier par date de création
          </label>

          <select
            id="ordre-tri"
            value={ordreTri}
            onChange={(e) => setOrdreTri(e.target.value as OrdreTri)}
            className="w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="RECENT">Plus récentes</option>
            <option value="ANCIEN">Plus anciennes</option>
          </select>
        </div>
      </div>

      {/* Filtres par statut */}
      <div className="flex flex-wrap gap-2">
        {filtres.map((filtre) => (
          <button
            key={filtre.value}
            type="button"
            onClick={() => setFiltreActif(filtre.value)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              filtreActif === filtre.value
                ? "bg-blue-600 text-white"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            }`}
          >
            {filtre.label}
          </button>
        ))}
      </div>

      {/* Résultat */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-slate-500">
          {listesFiltrees.length} liste(s) affichée(s) sur {listes.length}
        </p>

        {(recherche ||
          anneeSelectionnee !== "ALL" ||
          filtreActif !== "ALL" ||
          ordreTri !== "RECENT") && (
          <button
            type="button"
            onClick={() => {
              setRecherche("");
              setAnneeSelectionnee("ALL");
              setFiltreActif("ALL");
              setOrdreTri("RECENT");
            }}
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            Réinitialiser les filtres
          </button>
        )}
      </div>

      {listesFiltrees.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 px-6 py-10 text-center">
          <p className="font-semibold text-slate-800">Aucune liste trouvée.</p>
          <p className="mt-2 text-sm text-slate-500">
            Essayez de modifier vos critères de recherche ou vos filtres.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Classe</th>
                <th className="px-4 py-3">Année scolaire</th>
                <th className="px-4 py-3">Fournitures</th>
                <th className="px-4 py-3">Statut</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {listesFiltrees.map((liste) => (
                <tr key={liste.id} className="hover:bg-slate-50">
                  <td className="px-4 py-4 font-semibold text-slate-800">
                    {liste.schoolClass.name}
                  </td>

                  <td className="px-4 py-4 text-slate-600">
                    {liste.schoolYear}
                  </td>

                  <td className="px-4 py-4 text-slate-600">
                    {liste._count.items}
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        liste.status === "DRAFT"
                          ? "bg-amber-100 text-amber-800"
                          : liste.status === "PUBLISHED"
                            ? "bg-green-100 text-green-800"
                            : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {liste.status === "DRAFT"
                        ? "Brouillon"
                        : liste.status === "PUBLISHED"
                          ? "Publiée"
                          : "Archivée"}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <Link
                      href={`/espace-etablissement/listes/${liste.id}`}
                      className="font-semibold text-blue-600 hover:text-blue-800"
                    >
                      Consulter →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
