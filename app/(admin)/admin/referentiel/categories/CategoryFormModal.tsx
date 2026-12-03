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
        : [...current, level],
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
        type="button"
        onClick={() => setIsOpen(true)}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark"
      >
        <span className="text-lg leading-none">+</span>
        Ajouter une catégorie
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07124F]/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xl">
            {/* En-tête */}
            <div className="flex items-start justify-between border-b border-blue-100 bg-[#F4F8FF] px-6 py-5">
              <div>
                <h2 className="text-xl font-extrabold text-navy">
                  Nouvelle catégorie
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Définissez une catégorie de fournitures scolaires.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-blue-100 bg-white text-slate-400 transition hover:bg-blue-50 hover:text-navy"
                aria-label="Fermer"
              >
                ✕
              </button>
            </div>

            {/* Formulaire */}
            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="space-y-5 overflow-y-auto px-6 py-6">
                {/* Nom */}
                <div>
                  <label
                    htmlFor="category-name"
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
                    Nom de la catégorie
                  </label>

                  <input
                    id="category-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex. Cahiers et carnets"
                    maxLength={100}
                    required
                    className="h-12 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="category-description"
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
                    Description
                    <span className="ml-2 font-normal text-slate-400">
                      (facultatif)
                    </span>
                  </label>

                  <textarea
                    id="category-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Décrivez les fournitures concernées..."
                    rows={3}
                    maxLength={500}
                    className="w-full resize-none rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                {/* Niveaux scolaires */}
                <div>
                  <label className="mb-3 block text-sm font-semibold text-navy">
                    Niveaux scolaires concernés
                  </label>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {levels.map((level) => {
                      const checked = selectedLevels.includes(level.value);

                      return (
                        <label
                          key={level.value}
                          className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-sm transition ${
                            checked
                              ? "border-blue-300 bg-[#EAF2FF] text-brand"
                              : "border-blue-100 bg-white text-slate-600 hover:bg-[#F8FAFF]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleLevel(level.value)}
                            className="h-4 w-4 accent-[#0352E6]"
                          />
                          <span className="font-semibold">{level.label}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-blue-50 bg-white px-6 py-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => {
                    resetForm();
                    setIsOpen(false);
                  }}
                  disabled={isLoading}
                  className="flex h-11 items-center justify-center rounded-xl border border-blue-100 bg-white px-5 text-sm font-semibold text-slate-600 transition hover:bg-[#F8FAFF] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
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
