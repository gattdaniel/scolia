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

  const inputClassName =
    "h-12 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/10";

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        disabled={categoryLevels.length === 0}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span className="text-lg leading-none">+</span>
        Ajouter une caractéristique
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#07124F]/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xl">
            {/* En-tête */}
            <div className="flex shrink-0 items-start justify-between border-b border-blue-100 bg-[#F4F8FF] px-5 py-5 sm:px-6">
              <div>
                <span className="text-xs font-bold uppercase tracking-wide text-brand">
                  Référentiel des fournitures
                </span>

                <h2 className="mt-1 text-lg font-extrabold text-navy">
                  Nouvelle caractéristique
                </h2>

                <p className="mt-1 max-w-lg text-sm leading-5 text-ink">
                  Définissez les informations à renseigner pour cette catégorie.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                disabled={isLoading}
                className="ml-3 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xl text-slate-500 transition hover:bg-white hover:text-navy disabled:opacity-50"
                aria-label="Fermer"
              >
                ×
              </button>
            </div>

            {/* Formulaire */}
            <form
              onSubmit={handleSubmit}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="space-y-6 overflow-y-auto p-5 sm:p-6">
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
                    className={inputClassName}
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
                    className={inputClassName}
                  >
                    <option value="SELECT">Liste de choix</option>
                    <option value="NUMBER">Nombre</option>
                    <option value="TEXT">Texte libre</option>
                  </select>

                  <p className="mt-2 text-xs text-ink">
                    Choisissez le format de réponse attendu pour cette
                    caractéristique.
                  </p>
                </div>

                {/* Paramètres */}
                <div className="rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4 sm:p-5">
                  <h3 className="text-sm font-extrabold text-navy">
                    Paramètres de la caractéristique
                  </h3>

                  <div className="mt-4 space-y-4">
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={isRequired}
                        onChange={(event) =>
                          setIsRequired(event.target.checked)
                        }
                        className="mt-0.5 h-4 w-4 shrink-0 accent-blue-700"
                      />

                      <span>
                        <span className="block text-sm font-semibold text-navy">
                          Caractéristique obligatoire
                        </span>
                        <span className="mt-0.5 block text-xs text-ink">
                          L&apos;établissement devra obligatoirement renseigner cette
                          information.
                        </span>
                      </span>
                    </label>

                    {type === "SELECT" && (
                      <label className="flex cursor-pointer items-start gap-3 border-t border-blue-100 pt-4">
                        <input
                          type="checkbox"
                          checked={allowCustomValue}
                          onChange={(event) =>
                            setAllowCustomValue(event.target.checked)
                          }
                          className="mt-0.5 h-4 w-4 shrink-0 accent-blue-700"
                        />

                        <span>
                          <span className="block text-sm font-semibold text-navy">
                            Autoriser une valeur personnalisée
                          </span>
                          <span className="mt-0.5 block text-xs text-ink">
                            Permettre à l&apos;établissement de proposer un choix qui
                            ne figure pas dans la liste.
                          </span>
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                {/* Niveaux */}
                <div>
                  <label className="mb-3 block text-sm font-bold text-navy">
                    Niveaux scolaires concernés *
                  </label>

                  <div className="grid gap-3 sm:grid-cols-3">
                    {LEVELS.filter((level) =>
                      categoryLevels.includes(level.value),
                    ).map((level) => {
                      const isSelected = selectedLevels.includes(level.value);

                      return (
                        <label
                          key={level.value}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-semibold transition ${
                            isSelected
                              ? "border-blue-300 bg-blue-50 text-brand"
                              : "border-blue-100 bg-white text-navy hover:bg-[#F8FAFF]"
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => toggleLevel(level.value)}
                            className="h-4 w-4 accent-blue-700"
                          />
                          {level.label}
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Valeurs */}
                {type === "SELECT" && (
                  <div className="rounded-2xl border border-blue-100 bg-white p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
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
                        className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 text-xs font-bold text-brand transition hover:bg-blue-100"
                      >
                        <span className="text-base">+</span>
                        Ajouter une valeur
                      </button>
                    </div>

                    <div className="mt-4 space-y-3">
                      {values.map((value, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F8FF] text-xs font-bold text-brand">
                            {index + 1}
                          </div>

                          <input
                            type="text"
                            value={value}
                            onChange={(event) =>
                              updateValue(index, event.target.value)
                            }
                            maxLength={100}
                            placeholder={`Valeur ${index + 1}`}
                            className="h-12 min-w-0 flex-1 rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-2 focus:ring-brand/10"
                          />

                          {values.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeValue(index)}
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg text-red-500 transition hover:bg-red-50"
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
              </div>

              {/* Actions */}
              <div className="flex shrink-0 flex-col-reverse gap-3 border-t border-blue-100 bg-white px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={isLoading}
                  className="flex h-12 items-center justify-center rounded-xl border border-blue-100 px-5 text-sm font-bold text-navy transition hover:bg-[#F8FAFF] disabled:opacity-50"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex h-12 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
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
