"use client";

import { useState, useTransition } from "react";
import { toggleProductStatus } from "./actions";

type Props = {
  productId: number;
  isActive: boolean;
};

export default function ToggleProductStatus({ productId, isActive }: Props) {
  const [confirmation, setConfirmation] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    setMessage("");

    startTransition(async () => {
      try {
        const result = await toggleProductStatus(productId);

        setMessage(result.message);
        setSuccess(result.success);

        if (result.success) {
          setConfirmation(false);
        }
      } catch (error) {
        console.error("Erreur changement statut produit :", error);
        setMessage("Une erreur est survenue lors du changement de statut.");
        setSuccess(false);
      }
    });
  }

  return (
    <div className="min-w-[145px] space-y-2">
      {!confirmation ? (
        <button
          type="button"
          onClick={() => {
            setMessage("");
            setConfirmation(true);
          }}
          className={`inline-flex h-9 items-center justify-center rounded-lg px-3 text-xs font-bold transition ${
            isActive
              ? "border border-red-100 bg-red-50 text-red-700 hover:bg-red-100"
              : "border border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          }`}
        >
          {isActive ? "Désactiver" : "Réactiver"}
        </button>
      ) : (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-semibold leading-relaxed text-amber-900">
            {isActive
              ? "Confirmer la désactivation de ce produit ?"
              : "Confirmer la réactivation de ce produit ?"}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggle}
              disabled={isPending}
              className="inline-flex h-9 items-center justify-center rounded-lg bg-brand px-3 text-xs font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Traitement..." : "Confirmer"}
            </button>

            <button
              type="button"
              onClick={() => setConfirmation(false)}
              disabled={isPending}
              className="inline-flex h-9 items-center justify-center rounded-lg border border-amber-300 bg-white px-3 text-xs font-semibold text-amber-900 transition hover:bg-amber-100 disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {message && (
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-lg border px-3 py-2 text-xs font-medium ${
            success
              ? "border-emerald-100 bg-emerald-50 text-emerald-700"
              : "border-amber-200 bg-amber-50 text-amber-800"
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
