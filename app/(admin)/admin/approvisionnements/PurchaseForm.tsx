"use client";

import { useState } from "react";
import { createPurchase } from "./actions";

type ProductOption = {
  id: number;
  name: string;
  category: string;
  attributes: {
    id: number;
    attributeName: string;
    valueLabel: string;
    valueNumber: number | null;
  }[];
};

type PurchaseFormProps = {
  products: ProductOption[];
};

type PurchaseItemForm = {
  productId: string;
  quantity: string;
  unitPurchasePrice: string;
};

export default function PurchaseForm({ products }: PurchaseFormProps) {
  const [supplierName, setSupplierName] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [transportCost, setTransportCost] = useState("0");
  const [otherCosts, setOtherCosts] = useState("0");

  const [items, setItems] = useState<PurchaseItemForm[]>([
    {
      productId: "",
      quantity: "1",
      unitPurchasePrice: "",
    },
  ]);

  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const ajouterLigne = () => {
    setItems((current) => [
      ...current,
      {
        productId: "",
        quantity: "1",
        unitPurchasePrice: "",
      },
    ]);
  };

  const modifierLigne = (
    index: number,
    field: keyof PurchaseItemForm,
    value: string,
  ) => {
    setItems((current) =>
      current.map((item, i) =>
        i === index ? { ...item, [field]: value } : item,
      ),
    );
  };

  const supprimerLigne = (index: number) => {
    setItems((current) => current.filter((_, i) => i !== index));
  };

  const totalProduits = items.reduce((total, item) => {
    const quantity = Number(item.quantity) || 0;
    const price = Number(item.unitPurchasePrice) || 0;

    return total + quantity * price;
  }, 0);

  const totalGeneral =
    totalProduits + (Number(transportCost) || 0) + (Number(otherCosts) || 0);

  const formatFCFA = (amount: number) =>
    new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setMessage("");
    setSuccess(false);

    if (!supplierName.trim()) {
      setMessage("Veuillez renseigner le nom du fournisseur.");
      return;
    }

    if (!purchaseDate) {
      setMessage("Veuillez renseigner la date de l'achat.");
      return;
    }

    if (items.length === 0) {
      setMessage("Ajoutez au moins un produit.");
      return;
    }

    const lignesInvalides = items.some(
      (item) =>
        !item.productId ||
        !Number.isInteger(Number(item.quantity)) ||
        Number(item.quantity) <= 0 ||
        !Number.isFinite(Number(item.unitPurchasePrice)) ||
        Number(item.unitPurchasePrice) <= 0,
    );

    if (lignesInvalides) {
      setMessage("Vérifiez les produits, les quantités et les prix unitaires.");
      return;
    }

    if (
      !Number.isFinite(Number(transportCost)) ||
      Number(transportCost) < 0 ||
      !Number.isFinite(Number(otherCosts)) ||
      Number(otherCosts) < 0
    ) {
      setMessage("Les frais doivent être des nombres positifs ou nuls.");
      return;
    }

    setPending(true);

    try {
      const result = await createPurchase({
        supplierName: supplierName.trim(),
        purchaseDate,
        transportCost: Number(transportCost),
        otherCosts: Number(otherCosts),
        items: items.map((item) => ({
          productId: Number(item.productId),
          quantity: Number(item.quantity),
          unitPurchasePrice: Number(item.unitPurchasePrice),
        })),
      });

      setSuccess(result.success);
      setMessage(result.message);

      if (result.success) {
        setSupplierName("");
        setPurchaseDate("");
        setTransportCost("0");
        setOtherCosts("0");
        setItems([
          {
            productId: "",
            quantity: "1",
            unitPurchasePrice: "",
          },
        ]);
      }
    } catch {
      setSuccess(false);
      setMessage("Une erreur est survenue lors de l'enregistrement.");
    } finally {
      setPending(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-extrabold text-navy">
          Informations de l&apos;approvisionnement
        </h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-navy">
              Fournisseur
            </label>
            <input
              type="text"
              value={supplierName}
              onChange={(event) => setSupplierName(event.target.value)}
              placeholder="Ex. Fournisseur Douala"
              maxLength={100}
              required
              className="mt-2 w-full rounded-xl border border-blue-100 px-4 py-3 text-sm outline-none transition focus:border-brand"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-navy">
              Date de l&apos;achat
            </label>
            <input
              type="date"
              value={purchaseDate}
              onChange={(event) => setPurchaseDate(event.target.value)}
              required
              className="mt-2 w-full rounded-xl border border-blue-100 px-4 py-3 text-sm outline-none transition focus:border-brand"
            />
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-blue-100 px-5 py-5 sm:flex-row sm:items-center sm:px-6">
          <div>
            <h2 className="font-extrabold text-navy">Produits achetés</h2>
            <p className="mt-1 text-sm text-ink">
              Ajoutez les différents produits de cet approvisionnement.
            </p>
          </div>

          <button
            type="button"
            onClick={ajouterLigne}
            className="rounded-xl border border-blue-100 px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-blue-50"
          >
            + Ajouter un produit
          </button>
        </div>

        <div className="space-y-5 p-5 sm:p-6">
          {items.map((item, index) => {
            const selectedProduct = products.find(
              (product) => product.id === Number(item.productId),
            );

            return (
              <div
                key={index}
                className="rounded-xl border border-blue-100 bg-[#F8FAFE] p-4"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-bold text-navy">
                    Produit {index + 1}
                  </p>

                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => supprimerLigne(index)}
                      className="text-xs font-bold text-red-600 hover:underline"
                    >
                      Supprimer
                    </button>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="text-xs font-semibold text-navy">
                      Produit
                    </label>
                    <select
                      value={item.productId}
                      onChange={(event) =>
                        modifierLigne(index, "productId", event.target.value)
                      }
                      required
                      className="mt-2 w-full rounded-xl border border-blue-100 bg-white px-3 py-3 text-sm outline-none focus:border-brand"
                    >
                      <option value="">Sélectionner un produit</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} — {product.category}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-navy">
                      Quantité achetée
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={item.quantity}
                      onChange={(event) =>
                        modifierLigne(index, "quantity", event.target.value)
                      }
                      required
                      className="mt-2 w-full rounded-xl border border-blue-100 bg-white px-3 py-3 text-sm outline-none focus:border-brand"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-navy">
                      Prix unitaire payé (FCFA)
                    </label>
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={item.unitPurchasePrice}
                      onChange={(event) =>
                        modifierLigne(
                          index,
                          "unitPurchasePrice",
                          event.target.value,
                        )
                      }
                      placeholder="Ex. 125"
                      required
                      className="mt-2 w-full rounded-xl border border-blue-100 bg-white px-3 py-3 text-sm outline-none focus:border-brand"
                    />
                  </div>
                </div>

                {selectedProduct && selectedProduct.attributes.length > 0 && (
                  <div className="mt-4 rounded-lg border border-blue-100 bg-white p-3">
                    <p className="text-xs font-bold text-navy">
                      Caractéristiques du produit
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                      {selectedProduct.attributes.map((attribute) => (
                        <span
                          key={attribute.id}
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs text-navy"
                        >
                          {attribute.attributeName} : {attribute.valueLabel}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <p className="mt-4 text-right text-sm font-bold text-navy">
                  Sous-total :{" "}
                  {formatFCFA(
                    (Number(item.quantity) || 0) *
                      (Number(item.unitPurchasePrice) || 0),
                  )}
                </p>
              </div>
            );
          })}

          {products.length === 0 && (
            <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
              Aucun produit actif n&apos;est disponible dans le catalogue.
              Ajoutez d&apos;abord des produits.
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-extrabold text-navy">Frais supplémentaires</h2>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <label className="text-sm font-semibold text-navy">
              Frais de transport (FCFA)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={transportCost}
              onChange={(event) => setTransportCost(event.target.value)}
              className="mt-2 w-full rounded-xl border border-blue-100 px-4 py-3 text-sm outline-none focus:border-brand"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-navy">
              Autres frais (FCFA)
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={otherCosts}
              onChange={(event) => setOtherCosts(event.target.value)}
              className="mt-2 w-full rounded-xl border border-blue-100 px-4 py-3 text-sm outline-none focus:border-brand"
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <h2 className="font-extrabold text-navy">Récapitulatif</h2>

        <div className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between gap-4">
            <span className="text-ink">Total des produits</span>
            <strong className="text-navy">{formatFCFA(totalProduits)}</strong>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-ink">Transport</span>
            <strong className="text-navy">
              {formatFCFA(Number(transportCost) || 0)}
            </strong>
          </div>

          <div className="flex justify-between gap-4">
            <span className="text-ink">Autres frais</span>
            <strong className="text-navy">
              {formatFCFA(Number(otherCosts) || 0)}
            </strong>
          </div>

          <div className="border-t border-blue-100 pt-4">
            <div className="flex justify-between gap-4">
              <span className="font-bold text-navy">
                Coût total de l&apos;approvisionnement
              </span>
              <strong className="text-lg text-brand">
                {formatFCFA(totalGeneral)}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {message && (
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-xl p-4 text-sm font-medium ${
            success
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-800"
          }`}
        >
          {message}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="submit"
          disabled={pending || products.length === 0 || !purchaseDate}
          className="rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Enregistrement..." : "Enregistrer l'approvisionnement"}
        </button>
      </div>
    </form>
  );
}
