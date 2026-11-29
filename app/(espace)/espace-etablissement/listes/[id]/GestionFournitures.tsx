"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import FormulaireModificationFourniture from "./FormulaireModificationFourniture";
import { supprimerFourniture } from "./actions";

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
  subject: { name: string } | null;
  product: Produit | null;
};

type Props = {
  fournitures: Fourniture[];
  matieres: Matiere[];
  produits: Produit[];
  listId: number;
  categories: Categorie[];
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function GestionFournitures({
  fournitures,
  matieres,
  produits,
  listId,
  categories,
}: Props) {
  const router = useRouter();

  const [fournitureEnModification, setFournitureEnModification] = useState<
    number | null
  >(null);

  const [fournitureASupprimer, setFournitureASupprimer] =
    useState<Fourniture | null>(null);

  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  const fournitureSelectionnee = fournitures.find(
    (fourniture) => fourniture.id === fournitureEnModification,
  );

  function handleSuppression() {
    if (!fournitureASupprimer) return;

    setAlert(null);

    startTransition(async () => {
      try {
        const result = await supprimerFourniture(fournitureASupprimer.id);

        setAlert(result);

        if (result.success) {
          setFournitureASupprimer(null);
          setFournitureEnModification(null);
          router.refresh();
        }
      } catch {
        setAlert({
          success: false,
          message: "Une erreur est survenue lors de la suppression.",
        });
      }
    });
  }

  return (
    <div className="space-y-4">
      {alert && (
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-xl border p-3 text-sm ${
            alert.success
              ? "border-green-200 bg-green-50 text-green-800"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          <p className="font-semibold">
            {alert.success ? "Opération réussie" : "Action impossible"}
          </p>
          <p className="mt-1">{alert.message}</p>
        </div>
      )}

      {fournitures.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
          Aucune fourniture enregistrée pour le moment.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Fourniture</th>
                <th className="px-4 py-3">Matière</th>
                <th className="px-4 py-3">Produit Scolia</th>
                <th className="px-4 py-3">Quantité</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {fournitures.map((fourniture) => (
                <tr key={fourniture.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800">
                      {fourniture.label}
                    </p>

                    {fourniture.details && (
                      <p className="mt-1 text-xs text-slate-500">
                        {fourniture.details}
                      </p>
                    )}

                    {fourniture.attributes.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {fourniture.attributes.map((attribute) => (
                          <span
                            key={attribute.attributeId}
                            className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600"
                          >
                            {attribute.valueLabel}
                          </span>
                        ))}
                      </div>
                    )}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {fourniture.subject?.name ?? "Générale"}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {fourniture.product ? (
                      <div>
                        <p className="font-medium text-blue-700">
                          {fourniture.product.name}
                        </p>

                        <p className="text-xs text-slate-500">
                          {fourniture.product.category.name}
                        </p>

                        {fourniture.product.attributes.length > 0 && (
                          <div className="mt-1 space-y-1">
                            {fourniture.product.attributes.map(
                              (attribute, index) => (
                                <p
                                  key={`${attribute.attributeName}-${index}`}
                                  className="text-xs text-slate-500"
                                >
                                  {attribute.attributeName} :{" "}
                                  {attribute.valueLabel}
                                </p>
                              ),
                            )}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-slate-400">Non associé</span>
                    )}
                  </td>

                  <td className="px-4 py-3 text-slate-600">
                    {fourniture.quantity}
                  </td>

                  <td className="px-4 py-3">
                    {fourniture.isOptional ? (
                      <span className="rounded-full bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                        Facultative
                      </span>
                    ) : (
                      <span className="rounded-full bg-green-50 px-2 py-1 text-xs font-medium text-green-700">
                        Obligatoire
                      </span>
                    )}
                  </td>

                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAlert(null);
                          setFournitureASupprimer(null);
                          setFournitureEnModification(fourniture.id);
                        }}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        Modifier
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setAlert(null);
                          setFournitureEnModification(null);
                          setFournitureASupprimer(fourniture);
                        }}
                        className="font-medium text-red-600 hover:text-red-800"
                      >
                        Supprimer
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {fournitureSelectionnee && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-4">
          <h3 className="mb-3 font-semibold text-slate-800">
            Modifier la fourniture
          </h3>

          <FormulaireModificationFourniture
            fourniture={fournitureSelectionnee}
            matieres={matieres}
            produits={produits}
            categories={categories}
            onCancel={() => setFournitureEnModification(null)}
          />
        </div>
      )}

      {fournitureASupprimer && (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Supprimer cette fourniture ?
          </p>

          <p className="text-sm text-amber-800">
            La fourniture « {fournitureASupprimer.label} » sera définitivement
            supprimée. Cette opération ne pourra pas être annulée.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleSuppression}
              disabled={isPending}
              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Suppression..." : "Confirmer"}
            </button>

            <button
              type="button"
              onClick={() => setFournitureASupprimer(null)}
              disabled={isPending}
              className="rounded-lg border border-amber-200 px-3 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
