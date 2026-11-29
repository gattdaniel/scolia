"use client";

import { useState, useTransition, type FormEvent } from "react";
import { updateProduct, getProductFormOptions } from "./actions";

type ProductAttribute = {
  attributeId: string;
  attributeName: string;
  valueId: string | null;
  valueNumber: number | null;
  valueLabel: string;
};

type Product = {
  id: number;
  name: string;
  categoryId: string;
  marginRate: number | null;
  attributes: ProductAttribute[];
};

type CategoryAttribute = {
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

type ProductCategory = {
  id: string;
  name: string;
  attributes: CategoryAttribute[];
};

type AttributeInput = {
  valueId?: string;
  value?: string;
};

type Props = {
  product: Product;
};

export default function EditProductModal({ product }: Props) {
  const [ouvert, setOuvert] = useState(false);

  const [name, setName] = useState(product.name);
  const [categoryId, setCategoryId] = useState(product.categoryId);

  const [marginRate, setMarginRate] = useState(
    product.marginRate !== null ? String(Number(product.marginRate)) : "",
  );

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

  // ======================================================
  // INITIALISER LES CARACTÉRISTIQUES DU PRODUIT
  // ======================================================

  function initializeAttributeValues(category: ProductCategory) {
    const initialValues: Record<string, AttributeInput> = {};

    for (const attribute of category.attributes) {
      const existingAttribute = product.attributes.find(
        (item) => item.attributeId === attribute.id,
      );

      if (!existingAttribute) continue;

      if (attribute.type === "SELECT") {
        const existingValueIsActive = attribute.values.some(
          (value) => value.id === existingAttribute.valueId,
        );

        if (existingValueIsActive && existingAttribute.valueId) {
          initialValues[attribute.id] = {
            valueId: existingAttribute.valueId,
          };
        } else if (attribute.allowCustomValue && !existingAttribute.valueId) {
          initialValues[attribute.id] = {
            valueId: "__custom__",
            value: existingAttribute.valueLabel,
          };
        }
      } else {
        initialValues[attribute.id] = {
          value:
            attribute.type === "NUMBER" &&
            existingAttribute.valueNumber !== null
              ? String(existingAttribute.valueNumber)
              : existingAttribute.valueLabel,
        };
      }
    }

    setAttributeValues(initialValues);
  }

  // ======================================================
  // OUVRIR LA MODALE ET CHARGER LES OPTIONS
  // ======================================================

  async function ouvrirModal() {
    setOuvert(true);
    setMessage("");
    setSuccess(false);
    setLoadingOptions(true);

    setName(product.name);
    setCategoryId(product.categoryId);
    setMarginRate(
      product.marginRate !== null ? String(Number(product.marginRate)) : "",
    );

    try {
      const result = await getProductFormOptions();

      if (!result.success) {
        setMessage(result.message);
        setSuccess(false);
        return;
      }

      setCategories(result.categories);

      const currentCategory = result.categories.find(
        (category) => category.id === product.categoryId,
      );

      if (currentCategory) {
        setCategoryId(currentCategory.id);
        initializeAttributeValues(currentCategory);
      } else {
        setCategoryId("");
        setAttributeValues({});
        setMessage(
          "La catégorie actuelle est désactivée. Sélectionnez une catégorie active pour modifier ce produit.",
        );
        setSuccess(false);
      }
    } catch (error) {
      console.error("Erreur chargement options produit :", error);
      setMessage("Impossible de charger les catégories.");
      setSuccess(false);
    } finally {
      setLoadingOptions(false);
    }
  }

  // ======================================================
  // MODIFIER UNE CARACTÉRISTIQUE
  // ======================================================

  function updateAttribute(attributeId: string, input: AttributeInput) {
    setAttributeValues((previous) => ({
      ...previous,
      [attributeId]: input,
    }));
  }

  // ======================================================
  // CHANGER DE CATÉGORIE
  // ======================================================

  function handleCategoryChange(newCategoryId: string) {
    setCategoryId(newCategoryId);

    const newCategory = categories.find(
      (category) => category.id === newCategoryId,
    );

    if (newCategory) {
      initializeAttributeValues(newCategory);
    } else {
      setAttributeValues({});
    }
  }

  // ======================================================
  // ENREGISTRER LES MODIFICATIONS
  // ======================================================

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
        const result = await updateProduct({
          id: product.id,
          name,
          categoryId,
          attributes,
          marginRate: marge,
        });

        setMessage(result.message);
        setSuccess(result.success);
      } catch (error) {
        console.error("Erreur modification produit :", error);
        setMessage("Une erreur est survenue lors de la modification.");
        setSuccess(false);
      }
    });
  }

  // ======================================================
  // FERMER LA MODALE
  // ======================================================

  function fermerModal() {
    if (isPending) return;

    setOuvert(false);
    setMessage("");
  }

  // ======================================================
  // AFFICHAGE
  // ======================================================

  return (
    <>
      <button
        type="button"
        onClick={ouvrirModal}
        className="rounded-lg border border-blue-100 px-3 py-2 text-xs font-bold text-brand transition hover:bg-blue-50"
      >
        Modifier
      </button>

      {ouvert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy/50 p-4 backdrop-blur-sm"
          onClick={fermerModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`edit-product-title-${product.id}`}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id={`edit-product-title-${product.id}`}
                  className="text-xl font-extrabold text-navy"
                >
                  Modifier le produit
                </h2>

                <p className="mt-1 text-sm text-ink">
                  Modifiez les informations de ce produit.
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
                Chargement des caractéristiques...
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* NOM DU PRODUIT */}

                <div>
                  <label
                    htmlFor={`edit-name-${product.id}`}
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
                    Nom du produit
                  </label>

                  <input
                    id={`edit-name-${product.id}`}
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    maxLength={150}
                    required
                    className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />
                </div>

                {/* CATÉGORIE */}

                <div>
                  <label
                    htmlFor={`edit-category-${product.id}`}
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
                    Catégorie
                  </label>

                  <select
                    id={`edit-category-${product.id}`}
                    value={categoryId}
                    onChange={(event) =>
                      handleCategoryChange(event.target.value)
                    }
                    required
                    className="w-full rounded-xl border border-blue-100 bg-white px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                  >
                    <option value="">Sélectionner une catégorie</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* CARACTÉRISTIQUES DYNAMIQUES */}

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
                              htmlFor={`edit-attribute-${product.id}-${attribute.id}`}
                              className="mb-2 block text-sm font-semibold text-navy"
                            >
                              {attribute.name}

                              {attribute.isRequired && (
                                <span className="ml-1 text-red-600">*</span>
                              )}
                            </label>

                            {/* SELECT */}

                            {attribute.type === "SELECT" && (
                              <>
                                <select
                                  id={`edit-attribute-${product.id}-${attribute.id}`}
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
                                      className="mt-2 w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                                    />
                                  )}
                              </>
                            )}

                            {/* NUMBER */}

                            {attribute.type === "NUMBER" && (
                              <input
                                id={`edit-attribute-${product.id}-${attribute.id}`}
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
                                className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                              />
                            )}

                            {/* TEXT */}

                            {attribute.type === "TEXT" && (
                              <input
                                id={`edit-attribute-${product.id}-${attribute.id}`}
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
                                className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                              />
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                )}

                {/* MARGE COMMERCIALE */}

                <div>
                  <label
                    htmlFor={`edit-margin-${product.id}`}
                    className="mb-2 block text-sm font-semibold text-navy"
                  >
                    Marge spécifique (%)
                  </label>

                  <input
                    id={`edit-margin-${product.id}`}
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={marginRate}
                    onChange={(event) => setMarginRate(event.target.value)}
                    placeholder="Facultatif"
                    className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
                  />

                  <p className="mt-2 text-xs text-ink">
                    Laissez vide pour utiliser la marge globale.
                  </p>
                </div>

                {/* MESSAGE DE RETOUR */}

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

                {/* ACTIONS */}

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
                    disabled={isPending || !categoryId}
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
