
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { modifierFourniture } from "./actions";

type Matiere = {
  id: number;
  name: string;
};

type Produit = {
  id: number;
  name: string;
  category: {
    name: string;
  };
  attributes: {
    attributeName: string;
    valueLabel: string;
  }[];
};

type ValeurAttribut = {
  id: string;
  value: string;
};

type Attribut = {
  id: string;
  name: string;
  slug: string;
  type: "SELECT" | "NUMBER" | "TEXT";
  isRequired: boolean;
  allowCustomValue: boolean;
  values: ValeurAttribut[];
};

type Categorie = {
  id: string;
  name: string;
  slug: string;
  attributes: Attribut[];
};

type FournitureAttribut = {
  attributeId: string;
  valueId: string | null;
  valueLabel: string;
};

type Fourniture = {
  id: number;
  label: string;
  details: string | null;
  quantity: number;
  isOptional: boolean;
  subjectId: number | null;
  productId: number | null;
  categoryId: string | null;
  attributes: FournitureAttribut[];
};

type ValeurSaisie = {
  valueId: string;
  value: string;
};

type Props = {
  fourniture: Fourniture;
  matieres: Matiere[];
  produits: Produit[];
  categories: Categorie[];
  onCancel: () => void;
};

export default function FormulaireModificationFourniture({
  fourniture,
  matieres,
  produits,
  categories,
  onCancel,
}: Props) {
  const router = useRouter();

  const [label, setLabel] = useState(fourniture.label);
  const [details, setDetails] = useState(fourniture.details ?? "");
  const [quantity, setQuantity] = useState(String(fourniture.quantity));

  const [subjectId, setSubjectId] = useState(
    fourniture.subjectId ? String(fourniture.subjectId) : "",
  );

  const [productId, setProductId] = useState(
    fourniture.productId ? String(fourniture.productId) : "",
  );

  const [categoryId, setCategoryId] = useState(fourniture.categoryId ?? "");

  const [attributeValues, setAttributeValues] = useState<
    Record<string, ValeurSaisie>
  >(() => {
    const initialValues: Record<string, ValeurSaisie> = {};

    fourniture.attributes.forEach((attribute) => {
      initialValues[attribute.attributeId] = {
        valueId: attribute.valueId ?? "",
        value: attribute.valueLabel,
      };
    });

    return initialValues;
  });

  const [isOptional, setIsOptional] = useState(fourniture.isOptional);
  const [message, setMessage] = useState("");

  const [isPending, startTransition] = useTransition();

  const categorieSelectionnee = categories.find(
    (categorie) => categorie.id === categoryId,
  );

  function modifierValeurAttribut(
    attributeId: string,
    value: string,
    valueId = "",
  ) {
    setAttributeValues((previous) => ({
      ...previous,
      [attributeId]: {
        valueId,
        value,
      },
    }));
  }

  // Réinitialise les caractéristiques et le produit associé
  // lorsqu'une nouvelle catégorie est sélectionnée.
  function changerCategorie(newCategoryId: string) {
    setCategoryId(newCategoryId);
    setAttributeValues({});
    setProductId("");
    setMessage("");
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    const quantite = Number(quantity);

    if (!label.trim()) {
      setMessage("Veuillez renseigner le nom de la fourniture.");
      return;
    }

    if (!Number.isInteger(quantite) || quantite < 1) {
      setMessage("La quantité doit être un entier supérieur à zéro.");
      return;
    }

    if (categorieSelectionnee) {
      for (const attribut of categorieSelectionnee.attributes) {
        const saisie = attributeValues[attribut.id];
        const valeur = saisie?.value.trim() ?? "";

        if (attribut.isRequired && !valeur) {
          setMessage(
            `Veuillez renseigner la caractéristique « ${attribut.name} ».`,
          );
          return;
        }

        if (
          attribut.type === "SELECT" &&
          valeur &&
          !saisie?.valueId &&
          !attribut.allowCustomValue
        ) {
          setMessage(
            `La valeur personnalisée n'est pas autorisée pour « ${attribut.name} ».`,
          );
          return;
        }

        if (attribut.type === "NUMBER" && valeur) {
          const nombre = Number(valeur);

          if (!Number.isFinite(nombre) || nombre < 0) {
            setMessage(
              `Veuillez saisir un nombre valide pour « ${attribut.name} ».`,
            );
            return;
          }
        }
      }
    }

    const attributs = Object.entries(attributeValues)
      .filter(([, saisie]) => saisie.value.trim() !== "")
      .map(([attributeId, saisie]) => ({
        attributeId,
        valueId: saisie.valueId || null,
        value: saisie.value.trim(),
      }));

    startTransition(async () => {
      try {
        const resultat = await modifierFourniture(fourniture.id, {
          label: label.trim(),
          details: details.trim(),
          quantity: quantite,
          isOptional,
          subjectId: subjectId ? Number(subjectId) : null,
          productId: productId ? Number(productId) : null,
          categoryId: categoryId || null,
          attributes: attributs,
        });

        setMessage(resultat.message);

        if (resultat.success) {
          router.refresh();
          onCancel();
        }
      } catch {
        setMessage("Une erreur est survenue lors de la modification.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Nom de la fourniture *
        </label>

        <input
          type="text"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Catégorie
        </label>

        <select
          value={categoryId}
          onChange={(e) => changerCategorie(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="">Aucune catégorie</option>

          {categories.map((categorie) => (
            <option key={categorie.id} value={categorie.id}>
              {categorie.name}
            </option>
          ))}
        </select>
      </div>

      {categorieSelectionnee && (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-800">
            Caractéristiques de la fourniture
          </h3>

          {categorieSelectionnee.attributes.length === 0 && (
            <p className="text-sm text-slate-500">
              Cette catégorie ne possède pas de caractéristique particulière.
            </p>
          )}

          {categorieSelectionnee.attributes.map((attribut) => {
            const saisie = attributeValues[attribut.id] ?? {
              valueId: "",
              value: "",
            };

            return (
              <div key={attribut.id}>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {attribut.name}
                  {attribut.isRequired ? " *" : " (facultatif)"}
                </label>

                {attribut.type === "SELECT" && (
                  <>
                    <select
                      value={saisie.valueId}
                      onChange={(e) => {
                        const valeur = attribut.values.find(
                          (item) => item.id === e.target.value,
                        );

                        modifierValeurAttribut(
                          attribut.id,
                          valeur?.value ?? "",
                          valeur?.id ?? "",
                        );
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                    >
                      <option value="">Sélectionner une valeur</option>

                      {attribut.values.map((valeur) => (
                        <option key={valeur.id} value={valeur.id}>
                          {valeur.value}
                        </option>
                      ))}
                    </select>

                    {attribut.allowCustomValue && (
                      <input
                        type="text"
                        value={saisie.valueId ? "" : saisie.value}
                        onChange={(e) =>
                          modifierValeurAttribut(
                            attribut.id,
                            e.target.value,
                            "",
                          )
                        }
                        placeholder="Ou saisir une autre valeur"
                        className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                      />
                    )}
                  </>
                )}

                {attribut.type === "NUMBER" && (
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={saisie.value}
                    onChange={(e) =>
                      modifierValeurAttribut(attribut.id, e.target.value)
                    }
                    placeholder={`Saisir ${attribut.name.toLowerCase()}`}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                  />
                )}

                {attribut.type === "TEXT" && (
                  <input
                    type="text"
                    value={saisie.value}
                    onChange={(e) =>
                      modifierValeurAttribut(attribut.id, e.target.value)
                    }
                    placeholder={`Saisir ${attribut.name.toLowerCase()}`}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Détails (facultatif)
        </label>

        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Produit du catalogue Scolia
        </label>

        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="">Aucun produit associé</option>

          {produits.map((produit) => (
            <option key={produit.id} value={produit.id}>
              {produit.name} — {produit.category.name}
            </option>
          ))}
        </select>

        {productId && (
          <div className="mt-2 rounded-lg bg-blue-50 p-3">
            {produits
              .find((produit) => String(produit.id) === productId)
              ?.attributes.map((attribut, index) => (
                <p
                  key={`${attribut.attributeName}-${index}`}
                  className="text-xs text-blue-800"
                >
                  {attribut.attributeName} : {attribut.valueLabel}
                </p>
              ))}
          </div>
        )}

        <p className="mt-1 text-xs text-slate-500">
          L&apos;association avec un produit Scolia est facultative. Vous pouvez
          conserver une fourniture même si elle n&apos;est pas vendue dans notre
          catalogue.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Quantité *
          </label>

          <input
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            required
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-medium text-slate-700">
            Matière
          </label>

          <select
            value={subjectId}
            onChange={(e) => setSubjectId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          >
            <option value="">Aucune matière</option>

            {matieres.map((matiere) => (
              <option key={matiere.id} value={matiere.id}>
                {matiere.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={isOptional}
          onChange={(e) => setIsOptional(e.target.checked)}
          className="h-4 w-4"
        />
        Fourniture facultative
      </label>

      {message && (
        <p role="status" className="text-sm text-blue-700">
          {message}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-800 disabled:opacity-50"
        >
          {isPending ? "Enregistrement..." : "Enregistrer les modifications"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Annuler
        </button>
      </div>
    </form>
  );
}
