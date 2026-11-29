"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { desactiverClasse } from "./actions";

type Props = {
  classeId: number;
  nomClasse: string;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function DesactiverClasse({ classeId, nomClasse }: Props) {
  const router = useRouter();

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleDesactivation() {
    setAlert(null);

    startTransition(async () => {
      const result = await desactiverClasse(classeId);

      setAlert(result);

      if (result.success) {
        setShowConfirmation(false);
        router.refresh();
      }
    });
  }

  return (
    <div className="space-y-3">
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

      {!showConfirmation && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setAlert(null);
            setShowConfirmation(true);
          }}
          className="rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          Désactiver
        </button>
      )}

      {showConfirmation && (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Désactiver cette classe ?
          </p>

          <p className="text-sm text-amber-800">
            La classe « {nomClasse} » ne sera plus disponible pour les nouvelles
            listes. Ses données seront conservées.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDesactivation}
              disabled={isPending}
              className="rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {isPending ? "Désactivation..." : "Confirmer la désactivation"}
            </button>

            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              disabled={isPending}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
