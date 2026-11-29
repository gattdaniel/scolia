"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ajouterFourniture, rechercherProduitsCorrespondants } from "./actions";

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
    attributeId?: string;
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

type Props = {
  listId: number;
  matieres: Matiere[];
  produits: Produit[];
  categories: Categorie[];
};

type AttributeInput = {
  attributeId: string;
  valueId: string | null;
  value: string;
};

export default function FormulaireAjoutFourniture({
  listId,
  matieres,
  categories,
}: Props) {
  const router = useRouter();

  const [label, setLabel] = useState("");
  const [details, setDetails] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [subjectId, setSubjectId] = useState("");
  const [productId, setProductId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isOptional, setIsOptional] = useState(false);

  const [attributeValues, setAttributeValues] = useState<
    Record<string, { valueId: string; value: string }>
  >({});

  const [produitsCorrespondants, setProduitsCorrespondants] = useState<
    Produit[]
  >([]);

  const [messageRecherche, setMessageRecherche] = useState("");
  const [message, setMessage] = useState("");

  const [isPending, startTransition] = useTransition();
  const [isSearching, startSearchTransition] = useTransition();

  const categorieSelectionnee = categories.find(
    (category) => category.id === categoryId,
  );

  function handleCategoryChange(value: string) {
    setCategoryId(value);
    setAttributeValues({});
    setProductId("");
    setProduitsCorrespondants([]);
    setMessageRecherche("");
  }

  function handleAttributeChange(
    attributeId: string,
    valueId: string,
    value: string,
  ) {
    setAttributeValues((previous) => ({
      ...previous,
      [attributeId]: { valueId, value },
    }));

    setProductId("");
    setProduitsCorrespondants([]);
    setMessageRecherche("");
  }

  function construireAttributs(): AttributeInput[] {
    return Object.entries(attributeValues)
      .filter(([, input]) => input.value.trim() !== "")
      .map(([attributeId, input]) => ({
        attributeId,
        valueId: input.valueId || null,
        value: input.value.trim(),
      }));
  }

  function rechercherProduits() {
    setMessageRecherche("");
    setProduitsCorrespondants([]);
    setProductId("");

    if (!label.trim()) {
      setMessageRecherche("Renseignez d'abord le nom de la fourniture.");
      return;
    }

    const attributs = construireAttributs();

    startSearchTransition(async () => {
      try {
        const resultat = await rechercherProduitsCorrespondants(
          listId,
          label.trim(),
          categoryId || null,
          attributs,
        );

        setMessageRecherche(resultat.message);

        if (resultat.success) {
          setProduitsCorrespondants(resultat.produits);
        }
      } catch {
        setMessageRecherche("Une erreur est survenue pendant la recherche.");
      }
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!label.trim()) {
      setMessage("Veuillez renseigner le nom de la fourniture.");
      return;
    }

    const quantite = Number(quantity);

    if (!Number.isInteger(quantite) || quantite < 1) {
      setMessage("La quantité doit être un entier supérieur à zéro.");
      return;
    }

    if (categorieSelectionnee) {
      for (const attribute of categorieSelectionnee.attributes) {
        const input = attributeValues[attribute.id];
        const value = input?.value.trim() ?? "";

        if (attribute.isRequired && !value) {
          setMessage(`Veuillez renseigner le champ « ${attribute.name} ».`);
          return;
        }

        if (
          attribute.type === "NUMBER" &&
          value &&
          (!Number.isFinite(Number(value)) || Number(value) < 0)
        ) {
          setMessage(
            `La valeur du champ « ${attribute.name} » doit être un nombre positif ou nul.`,
          );
          return;
        }
      }
    }

    const attributs = construireAttributs();

    startTransition(async () => {
      try {
        const resultat = await ajouterFourniture({
          listId,
          label,
          details,
          quantity: quantite,
          isOptional,
          subjectId: subjectId ? Number(subjectId) : null,
          productId: productId ? Number(productId) : null,
          categoryId: categoryId || null,
          attributes: attributs,
        });

        setMessage(resultat.message);

        if (resultat.success) {
          setLabel("");
          setDetails("");
          setQuantity("1");
          setSubjectId("");
          setProductId("");
          setCategoryId("");
          setAttributeValues({});
          setIsOptional(false);
          setProduitsCorrespondants([]);
          setMessageRecherche("");

          router.refresh();
        }
      } catch {
        setMessage("Une erreur est survenue lors de l'ajout.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Nom de la fourniture *
        </label>

        <input
          type="text"
          value={label}
          onChange={(e) => {
            setLabel(e.target.value);
            setProductId("");
            setProduitsCorrespondants([]);
            setMessageRecherche("");
          }}
          placeholder="Ex : Cahier de français"
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
          required
        />
      </div>

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Catégorie de la fourniture
        </label>

        <select
          value={categoryId}
          onChange={(e) => handleCategoryChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
        >
          <option value="">Aucune catégorie</option>

          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      {categorieSelectionnee && categorieSelectionnee.attributes.length > 0 && (
        <div className="space-y-4 rounded-xl border border-blue-100 bg-blue-50/40 p-4">
          <div>
            <h3 className="font-semibold text-slate-800">
              Caractéristiques de la fourniture
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              Précisez les caractéristiques utiles pour identifier cette
              fourniture.
            </p>
          </div>

          {categorieSelectionnee.attributes.map((attribute) => {
            const selected = attributeValues[attribute.id];
            const currentValue = selected?.value ?? "";

            return (
              <div key={attribute.id}>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  {attribute.name}
                  {attribute.isRequired ? " *" : ""}
                </label>

                {attribute.type === "SELECT" && (
                  <select
                    value={selected?.valueId ?? ""}
                    onChange={(e) => {
                      const selectedOption = attribute.values.find(
                        (value) => value.id === e.target.value,
                      );

                      if (selectedOption) {
                        handleAttributeChange(
                          attribute.id,
                          selectedOption.id,
                          selectedOption.value,
                        );
                      } else {
                        handleAttributeChange(attribute.id, "", "");
                      }
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                    required={attribute.isRequired}
                  >
                    <option value="">Sélectionner une valeur</option>

                    {attribute.values.map((value) => (
                      <option key={value.id} value={value.id}>
                        {value.value}
                      </option>
                    ))}
                  </select>
                )}

                {attribute.type === "NUMBER" && (
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={currentValue}
                    onChange={(e) =>
                      handleAttributeChange(attribute.id, "", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                    required={attribute.isRequired}
                  />
                )}

                {attribute.type === "TEXT" && (
                  <input
                    type="text"
                    value={currentValue}
                    onChange={(e) =>
                      handleAttributeChange(attribute.id, "", e.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                    required={attribute.isRequired}
                  />
                )}

                {attribute.type === "SELECT" && attribute.allowCustomValue && (
                  <input
                    type="text"
                    placeholder="Ou précisez une autre valeur"
                    value={selected?.valueId === "" ? currentValue : ""}
                    onChange={(e) =>
                      handleAttributeChange(attribute.id, "", e.target.value)
                    }
                    className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3 outline-none focus:border-blue-500"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Détails complémentaires (facultatif)
        </label>

        <textarea
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Ex : Format 21 × 29,7 cm, grands carreaux..."
          rows={3}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
        />
      </div>

      {/* Rapprochement avec le catalogue Scolia */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/40 p-4">
        <h3 className="font-semibold text-slate-800">
          Correspondance avec le catalogue Scolia
        </h3>

        <p className="mt-1 text-sm text-slate-600">
          Recherchez les produits du catalogue qui pourraient correspondre à
          cette fourniture.
        </p>

        <button
          type="button"
          onClick={rechercherProduits}
          disabled={isSearching || !label.trim()}
          className="mt-3 rounded-lg border border-blue-700 px-4 py-2 text-sm font-medium text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSearching
            ? "Recherche en cours..."
            : "Rechercher des produits correspondants"}
        </button>

        {messageRecherche && (
          <p className="mt-3 text-sm text-slate-600">{messageRecherche}</p>
        )}

        {produitsCorrespondants.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-sm font-semibold text-slate-700">
              Produits proposés
            </p>

            {produitsCorrespondants.map((produit) => (
              <label
                key={produit.id}
                className={`block cursor-pointer rounded-lg border p-3 transition ${
                  productId === String(produit.id)
                    ? "border-blue-600 bg-blue-100"
                    : "border-slate-200 bg-white hover:border-blue-300"
                }`}
              >
                <div className="flex items-start gap-3">
                  <input
                    type="radio"
                    name="produitCorrespondant"
                    value={produit.id}
                    checked={productId === String(produit.id)}
                    onChange={() => setProductId(String(produit.id))}
                    className="mt-1"
                  />

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {produit.name}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {produit.category.name}
                    </p>

                    {produit.attributes.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {produit.attributes.map((attribute, index) => (
                          <p
                            key={`${attribute.attributeName}-${index}`}
                            className="text-xs text-slate-500"
                          >
                            {attribute.attributeName} : {attribute.valueLabel}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </label>
            ))}

            {productId && (
              <button
                type="button"
                onClick={() => setProductId("")}
                className="text-sm font-medium text-blue-700 hover:text-blue-900"
              >
                Retirer l&apos;association sélectionnée
              </button>
            )}
          </div>
        )}

        <p className="mt-3 text-xs text-slate-500">
          L&apos;association est facultative. Une fourniture peut être demandée même
          si Scolia ne la commercialise pas.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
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

      <button
        type="submit"
        disabled={isPending}
        className="rounded-lg bg-blue-700 px-6 py-3 font-medium text-white transition hover:bg-blue-800 disabled:opacity-50"
      >
        {isPending ? "Enregistrement..." : "Ajouter la fourniture"}
      </button>
    </form>
  );
}
