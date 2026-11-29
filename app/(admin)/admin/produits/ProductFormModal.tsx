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
        className="inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark"
      >
        <span aria-hidden="true">+</span>
        Ajouter un produit
      </button>

      {ouvert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-sm"
          onClick={fermerModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-modal-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="product-modal-title"
                  className="text-xl font-extrabold text-navy"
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
                className="flex h-9 w-9 items-center justify-center rounded-lg text-ink transition hover:bg-blue-50 disabled:opacity-50"
              >
                ✕
              </button>
            </div>

            {loadingOptions ? (
              <div className="py-12 text-center text-sm text-ink">
                Chargement des catégories et caractéristiques...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                <div>
                  <label
                    htmlFor="product-name"
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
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
                    className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="product-category"
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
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
                    className="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10 disabled:bg-gray-50"
                  >
                    <option value="">Sélectionner une catégorie</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>

                  {categories.length === 0 && (
                    <p className="mt-2 text-xs text-amber-700">
                      Aucune catégorie active. Créez ou réactivez une catégorie
                      dans le référentiel.
                    </p>
                  )}
                </div>

                {selectedCategory && (
                  <div className="space-y-4">
                    <div className="border-t border-blue-100 pt-4">
                      <h3 className="text-sm font-bold text-navy">
                        Caractéristiques du produit
                      </h3>

                      <p className="mt-1 text-xs text-ink">
                        Les caractéristiques dépendent de la catégorie
                        sélectionnée.
                      </p>
                    </div>

                    {selectedCategory.attributes.length === 0 ? (
                      <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm text-ink">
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
                              className="mb-2 block text-sm font-semibold text-navy"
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
                                  className="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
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
                                      className="mt-2 w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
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
                                className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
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
                                className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                              />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="product-margin"
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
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
                    className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />

                  <p className="mt-2 text-xs text-ink">
                    Laissez vide pour utiliser la marge globale définie dans les
                    paramètres commerciaux.
                  </p>
                </div>

                {message && (
                  <div
                    role="alert"
                    className={`rounded-xl px-4 py-3 text-sm font-medium ${
                      success
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-700"
                    }`}
                  >
                    {message}
                  </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={fermerModal}
                    disabled={isPending}
                    className="rounded-xl border border-blue-100 px-5 py-2.5 text-sm font-semibold text-navy transition hover:bg-blue-50 disabled:opacity-50"
                  >
                    Fermer
                  </button>

                  <button
                    type="submit"
                    disabled={
                      isPending || categories.length === 0 || !categoryId
                    }
                    className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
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
