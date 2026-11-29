"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { desactiverMatiere } from "./actions";

type Props = {
  matiereId: number;
  nomMatiere: string;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function DesactiverMatiere({ matiereId, nomMatiere }: Props) {
  const router = useRouter();

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleDesactivation() {
    setAlert(null);

    startTransition(async () => {
      const result = await desactiverMatiere(matiereId);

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
          onClick={() => {
            setAlert(null);
            setShowConfirmation(true);
          }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-50"
        >
          Désactiver
        </button>
      )}

      {showConfirmation && (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            Désactiver cette matière ?
          </p>

          <p className="text-sm text-amber-800">
            La matière « {nomMatiere} » ne sera plus disponible pour les
            nouvelles listes. Ses données seront conservées.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDesactivation}
              disabled={isPending}
              className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Désactivation..." : "Confirmer"}
            </button>

            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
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
