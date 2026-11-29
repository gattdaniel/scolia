
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { publierListe } from "./actions";

type Props = {
  listeId: number;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function PublicationListe({ listeId }: Props) {
  const router = useRouter();

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handlePublication() {
    if (isPending) return;

    setAlert(null);

    startTransition(async () => {
      try {
        const result = await publierListe(listeId);

        setAlert(result);

        if (result.success) {
          setShowConfirmation(false);
          router.refresh();
        }
      } catch {
        setAlert({
          success: false,
          message: "Une erreur est survenue lors de la publication.",
        });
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
          disabled={isPending}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Publier la liste
        </button>
      )}

      {showConfirmation && (
        <div className="space-y-3 rounded-xl border border-blue-200 bg-blue-50 p-4">
          <p className="text-sm font-semibold text-blue-900">
            Confirmer la publication ?
          </p>

          <p className="text-sm text-blue-800">
            Une fois publiée, cette liste sera accessible aux parents. Vous ne
            pourrez plus modifier ses fournitures.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handlePublication}
              disabled={isPending}
              className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Publication..." : "Confirmer"}
            </button>

            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              disabled={isPending}
              className="rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-800 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
