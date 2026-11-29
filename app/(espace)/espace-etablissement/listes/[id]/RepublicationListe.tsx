"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { republierListe } from "./actions";

type Props = {
  listeId: number;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function RepublicationListe({ listeId }: Props) {
  const router = useRouter();

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleRepublication() {
    if (isPending) return;

    setAlert(null);

    startTransition(async () => {
      try {
        const resultat = await republierListe(listeId);

        setAlert({
          success: resultat.success,
          message: resultat.message,
        });

        if (resultat.success) {
          setShowConfirmation(false);
          router.refresh();
        }
      } catch {
        setAlert({
          success: false,
          message: "Une erreur est survenue lors de la republication.",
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

      {!showConfirmation ? (
        <button
          type="button"
          onClick={() => {
            setAlert(null);
            setShowConfirmation(true);
          }}
          disabled={isPending}
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-2 text-sm font-semibold text-green-800 transition hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Republier la liste
        </button>
      ) : (
        <div className="rounded-xl border border-green-200 bg-green-50 p-4">
          <p className="font-semibold text-green-900">
            Confirmer la republication ?
          </p>

          <p className="mt-2 text-sm text-green-800">
            Cette liste redeviendra visible par les parents dans les résultats
            de recherche.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleRepublication}
              disabled={isPending}
              className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Republication..." : "Confirmer la republication"}
            </button>

            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              disabled={isPending}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
