
"use client";

import { useState } from "react";
import { createCategory } from "./actions";
import { toast } from "sonner";

type SchoolLevel = "MATERNAL" | "PRIMARY" | "SECONDARY";

const levels: { value: SchoolLevel; label: string }[] = [
  { value: "MATERNAL", label: "Maternelle" },
  { value: "PRIMARY", label: "Primaire" },
  { value: "SECONDARY", label: "Secondaire" },
];

export default function CategoryFormModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedLevels, setSelectedLevels] = useState<SchoolLevel[]>([
    "PRIMARY",
  ]);

  function toggleLevel(level: SchoolLevel) {
    setSelectedLevels((current) =>
      current.includes(level)
        ? current.filter((item) => item !== level)
        : [...current, level]
    );
  }

  function resetForm() {
    setName("");
    setDescription("");
    setSelectedLevels(["PRIMARY"]);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setIsLoading(true);

    try {
      const result = await createCategory({
        name,
        description: description || null,
        levels: selectedLevels,
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      resetForm();
      setIsOpen(false);
    } catch {
      toast.error("Une erreur inattendue est survenue.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
      >
        <span className="text-lg">+</span>
        Ajouter une catégorie
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  Nouvelle catégorie
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Définissez une catégorie de fournitures scolaires.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Nom de la catégorie
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex. Cahiers et carnets"
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Description
                  <span className="ml-2 font-normal text-slate-400">
                    (facultatif)
                  </span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Décrivez les fournitures concernées..."
                  rows={3}
                  maxLength={500}
                  className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Niveaux scolaires concernés
                </label>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {levels.map((level) => {
                    const checked = selectedLevels.includes(level.value);

                    return (
                      <label
                        key={level.value}
                        className={`flex cursor-pointer items-center gap-2 rounded-xl border p-3 text-sm transition ${
                          checked
                            ? "border-blue-500 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleLevel(level.value)}
                          className="accent-blue-600"
                        />
                        <span className="font-medium">{level.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setIsOpen(false);
                  }}
                  disabled={isLoading}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isLoading ? "Enregistrement..." : "Créer la catégorie"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
