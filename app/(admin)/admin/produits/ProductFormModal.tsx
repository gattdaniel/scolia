"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createProduct, getProductFormOptions } from "./actions";

type ProductCategory = {
  id: string;
  name: string;
  attributes: ProductAttribute[];
};

type ProductAttribute = {
  id: string;
  name: string;
  type: "SELECT" | "NUMBER" | "TEXT";
  isRequired: boolean;
  allowCustomValue: boolean;
  values: {
    id: string;
    value: string;
  }[];
};

type AttributeInput = {
  valueId?: string;
  value?: string;
};

export default function ProductFormModal() {
  const [ouvert, setOuvert] = useState(false);

  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [marginRate, setMarginRate] = useState("");

  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [attributeValues, setAttributeValues] = useState<
    Record<string, AttributeInput>
  >({});

  const [loadingOptions, setLoadingOptions] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const [isPending, startTransition] = useTransition();

  const selectedCategory = categories.find(
    (category) => category.id === categoryId,
  );

  const inputClass =
    "h-12 w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 text-sm text-navy outline-none transition placeholder:text-slate-400 focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/10";

  const labelClass = "mb-2 block text-sm font-semibold text-navy";

  function updateAttribute(attributeId: string, input: AttributeInput) {
    setAttributeValues((previous) => ({
      ...previous,
      [attributeId]: input,
    }));
  }

  async function ouvrirModal() {
    setOuvert(true);
    setMessage("");
    setSuccess(false);
    setLoadingOptions(true);

    try {
      const result = await getProductFormOptions();

      if (!result.success) {
        setMessage(result.message);
        setSuccess(false);
        return;
      }

      setCategories(result.categories);

      if (result.categories.length > 0) {
        setCategoryId(result.categories[0].id);
      } else {
        setCategoryId("");
      }
    } catch (error) {
      console.error("Erreur chargement formulaire produit :", error);
      setMessage("Impossible de charger les catégories.");
      setSuccess(false);
    } finally {
      setLoadingOptions(false);
    }
  }

  function handleCategoryChange(newCategoryId: string) {
    setCategoryId(newCategoryId);

    // Les caractéristiques sont réinitialisées
    // lorsqu'on change de catégorie.
    setAttributeValues({});
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess(false);

    const marge = marginRate.trim() === "" ? null : Number(marginRate);

    if (
      marginRate.trim() !== "" &&
      (!Number.isFinite(marge) || marge === null)
    ) {
      setMessage("Veuillez saisir une marge valide.");
      return;
    }

    if (!categoryId) {
      setMessage("Veuillez sélectionner une catégorie.");
      return;
    }

    const attributes = (selectedCategory?.attributes ?? []).map((attribute) => {
      const input = attributeValues[attribute.id] ?? {};

      if (attribute.type === "SELECT") {
        return {
          attributeId: attribute.id,
          valueId: input.valueId || null,
          value: input.value || null,
        };
      }

      return {
        attributeId: attribute.id,
        value: input.value ?? "",
      };
    });

    startTransition(async () => {
      try {
        const result = await createProduct({
          name,
          categoryId,
          attributes,
          marginRate: marge,
        });

        setMessage(result.message);
        setSuccess(result.success);

        if (result.success) {
          setName("");
          setMarginRate("");
          setAttributeValues({});
        }
      } catch (error) {
        console.error("Erreur création produit :", error);
        setMessage("Une erreur est survenue lors de l'enregistrement.");
        setSuccess(false);
      }
    });
  }

  function fermerModal() {
    if (isPending) return;

    setOuvert(false);
    setMessage("");
  }

  return (
    <>
      <button
        type="button"
        onClick={ouvrirModal}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark"
      >
        <span aria-hidden="true" className="text-lg leading-none">
          +
        </span>
        Ajouter un produit
      </button>

      {ouvert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#07124F]/50 p-4 backdrop-blur-sm"
          onClick={fermerModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-blue-100 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-blue-50 bg-[#F8FAFF] px-6 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand">
                  Gestion commerciale
                </p>

                <h2
                  id="product-modal-title"
                  className="mt-1 text-xl font-extrabold text-navy"
                >
                  Nouveau produit
                </h2>

                <p className="mt-1 text-sm text-ink">
                  Ajoutez un produit au catalogue Scolia.
                </p>
              </div>

              <button
                type="button"
                onClick={fermerModal}
                disabled={isPending}
                aria-label="Fermer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-ink transition hover:bg-blue-50 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {loadingOptions ? (
              <div className="flex flex-1 items-center justify-center py-16">
                <div className="text-center">
                  <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-brand" />
                  <p className="mt-4 text-sm font-medium text-ink">
                    Chargement des catégories et caractéristiques...
                  </p>
                </div>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="flex min-h-0 flex-1 flex-col"
              >
                <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6">
                  <div>
                    <label htmlFor="product-name" className={labelClass}>
                      Nom du produit
                    </label>

                    <input
                      id="product-name"
                      type="text"
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Ex. Cahier 200 pages"
                      maxLength={150}
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label htmlFor="product-category" className={labelClass}>
                      Catégorie
                    </label>

                    <select
                      id="product-category"
                      value={categoryId}
                      onChange={(event) =>
                        handleCategoryChange(event.target.value)
                      }
                      required
                      disabled={categories.length === 0}
                      className={`${inputClass} disabled:cursor-not-allowed disabled:bg-slate-100`}
                    >
                      <option value="">Sélectionner une catégorie</option>

                      {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>

                    {categories.length === 0 && (
                      <p className="mt-2 rounded-lg border border-amber-100 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                        Aucune catégorie active. Créez ou réactivez une
                        catégorie dans le référentiel.
                      </p>
                    )}
                  </div>

                  {selectedCategory && (
                    <div className="space-y-4 rounded-2xl border border-blue-100 bg-[#F8FAFF] p-4">
                      <div className="border-b border-blue-100 pb-3">
                        <h3 className="text-sm font-bold text-navy">
                          Caractéristiques du produit
                        </h3>

                        <p className="mt-1 text-xs text-ink">
                          Les caractéristiques dépendent de la catégorie
                          sélectionnée.
                        </p>
                      </div>

                      {selectedCategory.attributes.length === 0 ? (
                        <p className="rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm text-ink">
                          Aucune caractéristique active pour cette catégorie.
                        </p>
                      ) : (
                        selectedCategory.attributes.map((attribute) => {
                          const currentValue =
                            attributeValues[attribute.id] ?? {};

                          return (
                            <div key={attribute.id}>
                              <label
                                htmlFor={`attribute-${attribute.id}`}
                                className={labelClass}
                              >
                                {attribute.name}

                                {attribute.isRequired && (
                                  <span className="ml-1 text-red-600">*</span>
                                )}
                              </label>

                              {attribute.type === "SELECT" && (
                                <>
                                  <select
                                    id={`attribute-${attribute.id}`}
                                    value={
                                      currentValue.valueId === "__custom__"
                                        ? "__custom__"
                                        : (currentValue.valueId ?? "")
                                    }
                                    required={
                                      attribute.isRequired &&
                                      !attribute.allowCustomValue
                                    }
                                    onChange={(event) => {
                                      const value = event.target.value;

                                      if (value === "__custom__") {
                                        updateAttribute(attribute.id, {
                                          valueId: "__custom__",
                                          value: "",
                                        });
                                      } else {
                                        updateAttribute(attribute.id, {
                                          valueId: value,
                                          value: "",
                                        });
                                      }
                                    }}
                                    className={inputClass}
                                  >
                                    <option value="">
                                      Sélectionner une valeur
                                    </option>

                                    {attribute.values.map((value) => (
                                      <option key={value.id} value={value.id}>
                                        {value.value}
                                      </option>
                                    ))}

                                    {attribute.allowCustomValue && (
                                      <option value="__custom__">
                                        Autre valeur...
                                      </option>
                                    )}
                                  </select>

                                  {attribute.allowCustomValue &&
                                    currentValue.valueId === "__custom__" && (
                                      <input
                                        type="text"
                                        value={currentValue.value ?? ""}
                                        onChange={(event) =>
                                          updateAttribute(attribute.id, {
                                            valueId: "__custom__",
                                            value: event.target.value,
                                          })
                                        }
                                        maxLength={100}
                                        required={attribute.isRequired}
                                        placeholder="Saisir une valeur personnalisée"
                                        className={`${inputClass} mt-2`}
                                      />
                                    )}
                                </>
                              )}

                              {attribute.type === "NUMBER" && (
                                <input
                                  id={`attribute-${attribute.id}`}
                                  type="number"
                                  step="any"
                                  value={currentValue.value ?? ""}
                                  onChange={(event) =>
                                    updateAttribute(attribute.id, {
                                      value: event.target.value,
                                    })
                                  }
                                  required={attribute.isRequired}
                                  placeholder={`Saisir ${attribute.name.toLowerCase()}`}
                                  className={inputClass}
                                />
                              )}

                              {attribute.type === "TEXT" && (
                                <input
                                  id={`attribute-${attribute.id}`}
                                  type="text"
                                  value={currentValue.value ?? ""}
                                  onChange={(event) =>
                                    updateAttribute(attribute.id, {
                                      value: event.target.value,
                                    })
                                  }
                                  maxLength={200}
                                  required={attribute.isRequired}
                                  placeholder={`Saisir ${attribute.name.toLowerCase()}`}
                                  className={inputClass}
                                />
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  )}

                  <div>
                    <label htmlFor="product-margin" className={labelClass}>
                      Marge spécifique (%)
                    </label>

                    <input
                      id="product-margin"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={marginRate}
                      onChange={(event) => setMarginRate(event.target.value)}
                      placeholder="Ex. 25 (facultatif)"
                      className={inputClass}
                    />

                    <p className="mt-2 text-xs leading-relaxed text-ink">
                      Laissez vide pour utiliser la marge globale définie dans
                      les paramètres commerciaux.
                    </p>
                  </div>

                  {message && (
                    <div
                      role="alert"
                      className={`rounded-xl border px-4 py-3 text-sm font-medium ${
                        success
                          ? "border-emerald-100 bg-emerald-50 text-emerald-700"
                          : "border-red-100 bg-red-50 text-red-700"
                      }`}
                    >
                      {message}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3 border-t border-blue-50 bg-[#F8FAFF] px-6 py-4">
                  <button
                    type="button"
                    onClick={fermerModal}
                    disabled={isPending}
                    className="h-11 rounded-xl border border-blue-100 bg-white px-5 text-sm font-semibold text-navy transition hover:bg-blue-50 disabled:opacity-50"
                  >
                    Fermer
                  </button>

                  <button
                    type="submit"
                    disabled={
                      isPending || categories.length === 0 || !categoryId
                    }
                    className="h-11 rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isPending ? "Enregistrement..." : "Enregistrer"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
