
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createAttribute } from "../actions";

type SchoolLevel = "MATERNAL" | "PRIMARY" | "SECONDARY";
type AttributeType = "SELECT" | "NUMBER" | "TEXT";

type Props = {
  categoryId: string;
  categoryLevels: SchoolLevel[];
};

const LEVELS: { value: SchoolLevel; label: string }[] = [
  { value: "MATERNAL", label: "Maternelle" },
  { value: "PRIMARY", label: "Primaire" },
  { value: "SECONDARY", label: "Secondaire" },
];

export default function AttributeFormModal({
  categoryId,
  categoryLevels,
}: Props) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [name, setName] = useState("");
  const [type, setType] = useState<AttributeType>("SELECT");
  const [isRequired, setIsRequired] = useState(false);
  const [allowCustomValue, setAllowCustomValue] = useState(false);
  const [selectedLevels, setSelectedLevels] =
    useState<SchoolLevel[]>(categoryLevels);
  const [values, setValues] = useState<string[]>([""]);

  function resetForm() {
    setName("");
    setType("SELECT");
    setIsRequired(false);
    setAllowCustomValue(false);
    setSelectedLevels(categoryLevels);
    setValues([""]);
  }

  function toggleLevel(level: SchoolLevel) {
    setSelectedLevels((current) =>
      current.includes(level)
        ? current.filter((item) => item !== level)
        : [...current, level],
    );
  }

  function updateValue(index: number, value: string) {
    setValues((current) =>
      current.map((item, i) => (i === index ? value : item)),
    );
  }

  function addValue() {
    setValues((current) => [...current, ""]);
  }

  function removeValue(index: number) {
    setValues((current) => current.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      toast.error("Le nom de la caractéristique est obligatoire.");
      return;
    }

    if (selectedLevels.length === 0) {
      toast.error("Sélectionnez au moins un niveau scolaire.");
      return;
    }

    const cleanValues = values.map((value) => value.trim()).filter(Boolean);

    if (type === "SELECT" && cleanValues.length !== new Set(cleanValues).size) {
      toast.error("Les valeurs proposées ne doivent pas être en double.");
      return;
    }

    setIsLoading(true);

    try {
      const result = await createAttribute({
        categoryId,
        name,
        type,
        isRequired,
        allowCustomValue: type === "SELECT" && allowCustomValue,
        levels: selectedLevels,
        values: type === "SELECT" ? cleanValues : [],
      });

      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message);
      resetForm();
      setIsOpen(false);
      router.refresh();
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        disabled={categoryLevels.length === 0}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="text-lg leading-none">+</span>
        Ajouter une caractéristique
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-blue-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-extrabold text-navy">
                  Nouvelle caractéristique
                </h2>
                <p className="mt-1 text-sm text-ink">
                  Définissez les informations à renseigner pour cette catégorie.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
                className="rounded-lg px-3 py-2 text-xl text-slate-500 hover:bg-slate-100"
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              {/* Nom */}
              <div>
                <label className="mb-2 block text-sm font-bold text-navy">
                  Nom de la caractéristique *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  maxLength={100}
                  placeholder="Ex. : Nombre de pages"
                  required
                  className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                />
              </div>

              {/* Type */}
              <div>
                <label className="mb-2 block text-sm font-bold text-navy">
                  Type de donnée *
                </label>
                <select
                  value={type}
                  onChange={(event) => {
                    const nextType = event.target.value as AttributeType;
                    setType(nextType);

                    if (nextType !== "SELECT") {
                      setAllowCustomValue(false);
                      setValues([""]);
                    }
                  }}
                  className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm outline-none focus:border-brand"
                >
                  <option value="SELECT">Liste de choix</option>
                  <option value="NUMBER">Nombre</option>
                  <option value="TEXT">Texte libre</option>
                </select>
              </div>

              {/* Paramètres */}
              <div className="space-y-3 rounded-xl bg-slate-50 p-4">
                <label className="flex items-center gap-3 text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={isRequired}
                    onChange={(event) => setIsRequired(event.target.checked)}
                    className="h-4 w-4 accent-blue-700"
                  />
                  Cette caractéristique est obligatoire.
                </label>

                {type === "SELECT" && (
                  <label className="flex items-center gap-3 text-sm text-navy">
                    <input
                      type="checkbox"
                      checked={allowCustomValue}
                      onChange={(event) =>
                        setAllowCustomValue(event.target.checked)
                      }
                      className="h-4 w-4 accent-blue-700"
                    />
                    Autoriser une valeur personnalisée.
                  </label>
                )}
              </div>

              {/* Niveaux */}
              <div>
                <label className="mb-3 block text-sm font-bold text-navy">
                  Niveaux scolaires concernés *
                </label>

                <div className="grid gap-3 sm:grid-cols-3">
                  {LEVELS.filter((level) =>
                    categoryLevels.includes(level.value),
                  ).map((level) => (
                    <label
                      key={level.value}
                      className="flex cursor-pointer items-center gap-2 rounded-xl border border-blue-100 p-3 text-sm font-medium text-navy"
                    >
                      <input
                        type="checkbox"
                        checked={selectedLevels.includes(level.value)}
                        onChange={() => toggleLevel(level.value)}
                        className="h-4 w-4 accent-blue-700"
                      />
                      {level.label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Valeurs */}
              {type === "SELECT" && (
                <div>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <div>
                      <label className="block text-sm font-bold text-navy">
                        Valeurs prédéfinies
                      </label>
                      <p className="mt-1 text-xs text-ink">
                        Ajoutez les choix proposés aux établissements.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addValue}
                      className="shrink-0 rounded-lg bg-blue-50 px-3 py-2 text-xs font-bold text-brand hover:bg-blue-100"
                    >
                      + Ajouter
                    </button>
                  </div>

                  <div className="space-y-2">
                    {values.map((value, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={value}
                          onChange={(event) =>
                            updateValue(index, event.target.value)
                          }
                          maxLength={100}
                          placeholder={`Valeur ${index + 1}`}
                          className="min-w-0 flex-1 rounded-xl border border-blue-100 px-4 py-2.5 text-sm outline-none focus:border-brand"
                        />

                        {values.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeValue(index)}
                            className="rounded-lg px-3 text-red-500 hover:bg-red-50"
                            aria-label={`Supprimer la valeur ${index + 1}`}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-blue-50 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isLoading}
                  className="rounded-xl border border-blue-100 px-5 py-3 text-sm font-bold text-navy hover:bg-slate-50 disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
                >
                  {isLoading ? "Enregistrement..." : "Créer la caractéristique"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
