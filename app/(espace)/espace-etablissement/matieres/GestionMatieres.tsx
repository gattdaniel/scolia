"use client";

import { useState } from "react";
import MatiereFormulaire from "./MatiereFormulaire";
import ModifierMatiere from "./ModifierMatiere";
import DesactiverMatiere from "./DesactiverMatiere";
import ReactiverMatiere from "./ReactiverMatiere";

type Matiere = {
  id: number;
  name: string;
  isActive: boolean;
};

type Classe = {
  id: number;
  name: string;
  subjects: Matiere[];
};

type Props = {
  classes: Classe[];
};

export default function GestionMatieres({ classes }: Props) {
  const [classeId, setClasseId] = useState(classes[0]?.id.toString() ?? "");

  const classeSelectionnee = classes.find(
    (classe) => String(classe.id) === classeId,
  );

  if (classes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <h2 className="text-lg font-bold text-[#102D63]">
          Aucune classe disponible
        </h2>

        <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
          Vous devez d&apos;abord créer une classe active avant de pouvoir lui
          associer des matières.
        </p>
      </div>
    );
  }

  const matieresActives =
    classeSelectionnee?.subjects.filter((matiere) => matiere.isActive) ?? [];

  const matieresDesactivees =
    classeSelectionnee?.subjects.filter((matiere) => !matiere.isActive) ?? [];

  return (
    <div className="space-y-8">
      {/* Sélection de la classe */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <label
          htmlFor="selection-classe"
          className="block text-sm font-semibold text-[#102D63]"
        >
          Sélectionner une classe
        </label>

        <select
          id="selection-classe"
          value={classeId}
          onChange={(e) => setClasseId(e.target.value)}
          className="mt-2 w-full max-w-md rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#102D63] outline-none transition focus:border-[#0352E6] focus:ring-2 focus:ring-[#0352E6]/10"
        >
          {classes.map((classe) => (
            <option key={classe.id} value={classe.id}>
              {classe.name}
            </option>
          ))}
        </select>

        {classeSelectionnee && (
          <p className="mt-3 text-sm text-slate-500">
            Gestion des matières de la classe{" "}
            <strong className="text-[#102D63]">
              {classeSelectionnee.name}
            </strong>
          </p>
        )}
      </section>

      {/* Matières actives */}
      <section>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#102D63]">
              Matières actives
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {matieresActives.length} matière(s) active(s)
            </p>
          </div>

          {classeSelectionnee && (
            <MatiereFormulaire classeId={classeSelectionnee.id} />
          )}
        </div>

        {matieresActives.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <h3 className="text-lg font-bold text-[#102D63]">
              Aucune matière enregistrée
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Ajoutez les matières enseignées dans cette classe.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matieresActives.map((matiere) => (
              <div
                key={matiere.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-[#0352E6] hover:shadow-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E2EEFE] text-lg font-bold text-[#0352E6]">
                    {matiere.name.charAt(0).toUpperCase()}
                  </div>

                  <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                    Active
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#102D63]">
                  {matiere.name}
                </h3>

                <div className="mt-4 flex flex-wrap gap-2">
                  <ModifierMatiere
                    matiereId={matiere.id}
                    nomActuel={matiere.name}
                  />

                  <DesactiverMatiere
                    matiereId={matiere.id}
                    nomMatiere={matiere.name}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Matières désactivées */}
      <section>
        <div className="mb-6">
          <h2 className="text-xl font-bold text-[#102D63]">
            Matières désactivées
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            {matieresDesactivees.length} matière(s) désactivée(s)
          </p>
        </div>

        {matieresDesactivees.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
            <p className="text-sm text-slate-500">
              Aucune matière désactivée pour le moment.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matieresDesactivees.map((matiere) => (
              <div
                key={matiere.id}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-lg font-bold text-slate-500">
                    {matiere.name.charAt(0).toUpperCase()}
                  </div>

                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Désactivée
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-bold text-[#102D63]">
                  {matiere.name}
                </h3>

                <div className="mt-4">
                  <ReactiverMatiere matiereId={matiere.id} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
