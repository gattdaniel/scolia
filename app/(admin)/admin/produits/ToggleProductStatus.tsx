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
      const result = await toggleProductStatus(productId);

      setMessage(result.message);
      setSuccess(result.success);

      if (result.success) {
        setConfirmation(false);
      }
    });
  }

  return (
    <div className="space-y-2">
      {!confirmation ? (
        <button
          type="button"
          onClick={() => setConfirmation(true)}
          className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
            isActive
              ? "bg-red-50 text-red-700 hover:bg-red-100"
              : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
          }`}
        >
          {isActive ? "Désactiver" : "Réactiver"}
        </button>
      ) : (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="text-xs font-medium text-amber-800">
            {isActive
              ? "Confirmer la désactivation de ce produit ?"
              : "Confirmer la réactivation de ce produit ?"}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggle}
              disabled={isPending}
              className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white hover:bg-brand-dark disabled:opacity-50"
            >
              {isPending ? "Traitement..." : "Confirmer"}
            </button>

            <button
              type="button"
              onClick={() => setConfirmation(false)}
              disabled={isPending}
              className="rounded-lg border border-amber-300 px-3 py-2 text-xs font-semibold text-amber-800 hover:bg-amber-100 disabled:opacity-50"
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
          className={`rounded-lg px-3 py-2 text-xs font-medium ${
            success
              ? "bg-green-50 text-green-700"
              : "bg-amber-50 text-amber-800"
          }`}
        >
          {message}
        </div>
      )}
    </div>
  );
}
