"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { updateAttribute } from "../actions";

type SchoolLevel = "MATERNAL" | "PRIMARY" | "SECONDARY";
type AttributeType = "SELECT" | "NUMBER" | "TEXT";

type AttributeData = {
  id: string;
  categoryId: string;
  name: string;
  type: AttributeType;
  isRequired: boolean;
  allowCustomValue: boolean;
  levels: { level: SchoolLevel }[];
  values: {
    id: string;
    value: string;
    isActive: boolean;
  }[];
};

type Props = {
  attribute: AttributeData;
  categoryLevels: SchoolLevel[];
};

const LEVEL_LABELS: Record<SchoolLevel, string> = {
  MATERNAL: "Maternelle",
  PRIMARY: "Primaire",
  SECONDARY: "Secondaire",
};

export default function EditAttributeModal({
  attribute,
  categoryLevels,
}: Props) {
  const router = useRouter();

  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState(attribute.name);
  const [type, setType] = useState<AttributeType>(attribute.type);
  const [isRequired, setIsRequired] = useState(attribute.isRequired);
  const [allowCustomValue, setAllowCustomValue] = useState(
    attribute.allowCustomValue,
  );
  const [levels, setLevels] = useState<SchoolLevel[]>(
    attribute.levels.map((item) => item.level),
  );
  const [values, setValues] = useState<string[]>(
    attribute.values.filter((item) => item.isActive).map((item) => item.value),
  );

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function toggleLevel(level: SchoolLevel) {
    setLevels((current) =>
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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const result = await updateAttribute({
        id: attribute.id,
        categoryId: attribute.categoryId,
        name,
        type,
        isRequired,
        allowCustomValue: type === "SELECT" && allowCustomValue,
        levels,
        values: type === "SELECT" ? values : [],
      });

      setMessage(result.message);

      if (result.success) {
        setIsOpen(false);
        router.refresh();
      }
    } catch {
      setMessage("Une erreur inattendue est survenue.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setMessage("");
          setIsOpen(true);
        }}
        className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-bold text-brand transition hover:bg-blue-50"
      >
        Modifier
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-blue-100 px-6 py-5">
              <h2 className="text-lg font-extrabold text-navy">
                Modifier la caractéristique
              </h2>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-lg px-3 py-2 text-xl text-ink hover:bg-slate-100"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6 p-6">
              <div>
                <label className="mb-2 block text-sm font-semibold text-navy">
                  Nom
                </label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={100}
                  required
                  className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-navy">
                  Type de donnée
                </label>
                <select
                  value={type}
                  onChange={(e) => {
                    const nextType = e.target.value as AttributeType;
                    setType(nextType);

                    if (nextType !== "SELECT") {
                      setAllowCustomValue(false);
                      setValues([]);
                    }
                  }}
                  className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm"
                >
                  <option value="SELECT">Liste de choix</option>
                  <option value="NUMBER">Nombre</option>
                  <option value="TEXT">Texte</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="flex items-center gap-3 text-sm text-navy">
                  <input
                    type="checkbox"
                    checked={isRequired}
                    onChange={(e) => setIsRequired(e.target.checked)}
                  />
                  Caractéristique obligatoire
                </label>

                {type === "SELECT" && (
                  <label className="flex items-center gap-3 text-sm text-navy">
                    <input
                      type="checkbox"
                      checked={allowCustomValue}
                      onChange={(e) => setAllowCustomValue(e.target.checked)}
                    />
                    Autoriser une valeur personnalisée
                  </label>
                )}
              </div>

              <div>
                <p className="mb-3 text-sm font-semibold text-navy">
                  Niveaux scolaires concernés
                </p>

                <div className="flex flex-wrap gap-4">
                  {categoryLevels.map((level) => (
                    <label
                      key={level}
                      className="flex items-center gap-2 text-sm text-navy"
                    >
                      <input
                        type="checkbox"
                        checked={levels.includes(level)}
                        onChange={() => toggleLevel(level)}
                      />
                      {LEVEL_LABELS[level]}
                    </label>
                  ))}
                </div>
              </div>

              {type === "SELECT" && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-sm font-semibold text-navy">
                      Valeurs proposées
                    </p>

                    <button
                      type="button"
                      onClick={() => setValues((current) => [...current, ""])}
                      className="text-xs font-bold text-brand"
                    >
                      + Ajouter
                    </button>
                  </div>

                  <div className="space-y-2">
                    {values.map((value, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          value={value}
                          onChange={(e) => updateValue(index, e.target.value)}
                          maxLength={100}
                          placeholder="Ex. Bleu"
                          className="min-w-0 flex-1 rounded-lg border border-blue-100 px-3 py-2 text-sm"
                        />

                        <button
                          type="button"
                          onClick={() =>
                            setValues((current) =>
                              current.filter((_, i) => i !== index),
                            )
                          }
                          className="text-xs font-semibold text-red-600"
                        >
                          Retirer
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {message && (
                <p className="rounded-lg bg-slate-50 p-3 text-sm text-ink">
                  {message}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-blue-50 pt-5">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  disabled={loading}
                  className="rounded-xl border border-blue-100 px-4 py-2.5 text-sm font-semibold text-navy"
                >
                  Annuler
                </button>

                <button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50"
                >
                  {loading ? "Enregistrement..." : "Enregistrer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
