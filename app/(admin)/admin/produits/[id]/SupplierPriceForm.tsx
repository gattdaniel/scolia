"use client";

import { useState, useTransition, type FormEvent } from "react";
import { createSupplierPrice } from "./actions";

type Props = {
  productId: number;
};

export default function SupplierPriceForm({ productId }: Props) {
  const [supplierName, setSupplierName] = useState("");
  const [purchasePrice, setPurchasePrice] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    startTransition(async () => {
      const result = await createSupplierPrice({
        productId,
        supplierName,
        purchasePrice: Number(purchasePrice),
        quantity: Number(quantity),
      });

      setMessage(result.message);
      setSuccess(result.success);

      if (result.success) {
        setSupplierName("");
        setPurchasePrice("");
        setQuantity("");
      }
    });
  }

  return (
    <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6">
        <h2 className="font-extrabold text-navy">
          Enregistrer un prix fournisseur
        </h2>
        <p className="mt-1 text-sm text-ink">
          Saisissez les informations communiquées par le fournisseur.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label
            htmlFor="supplier-name"
            className="mb-2 block text-sm font-semibold text-navy"
          >
            Nom du fournisseur
          </label>

          <input
            id="supplier-name"
            type="text"
            value={supplierName}
            onChange={(event) => setSupplierName(event.target.value)}
            placeholder="Ex. Fournisseur Douala"
            maxLength={100}
            required
            className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>

        <div>
          <label
            htmlFor="supplier-price"
            className="mb-2 block text-sm font-semibold text-navy"
          >
            Prix d&apos;achat unitaire (FCFA)
          </label>

          <input
            id="supplier-price"
            type="number"
            min="0.01"
            step="0.01"
            value={purchasePrice}
            onChange={(event) => setPurchasePrice(event.target.value)}
            placeholder="Ex. 125"
            required
            className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>

        <div>
          <label
            htmlFor="supplier-quantity"
            className="mb-2 block text-sm font-semibold text-navy"
          >
            Quantité concernée
          </label>

          <input
            id="supplier-quantity"
            type="number"
            min="1"
            step="1"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="Ex. 100"
            required
            className="w-full rounded-xl border border-blue-100 px-4 py-3 text-sm text-navy outline-none focus:border-brand focus:ring-2 focus:ring-brand/10"
          />
        </div>

        {message && (
          <div
            role="alert"
            aria-live="polite"
            className={`rounded-xl px-4 py-3 text-sm font-medium sm:col-span-2 ${
              success
                ? "bg-green-50 text-green-700"
                : "bg-amber-50 text-amber-800"
            }`}
          >
            {message}
          </div>
        )}

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={isPending}
            className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPending ? "Enregistrement..." : "Enregistrer le prix"}
          </button>
        </div>
      </form>
    </section>
  );
}
