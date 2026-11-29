"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { archiverListe } from "./actions";

type Props = {
  listeId: number;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function ArchivageListe({ listeId }: Props) {
  const router = useRouter();

  const [showConfirmation, setShowConfirmation] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleArchivage() {
    if (isPending) return;

    setAlert(null);

    startTransition(async () => {
      try {
        const resultat = await archiverListe(listeId);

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
          message: "Une erreur est survenue lors de l'archivage.",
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
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 transition hover:bg-amber-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Archiver la liste
        </button>
      ) : (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="font-semibold text-amber-900">
            Confirmer l&apos;archivage ?
          </p>

          <p className="mt-2 text-sm text-amber-800">
            Cette liste ne sera plus visible par les parents dans les résultats
            de recherche. Elle restera conservée et pourra être republiée
            ultérieurement.
          </p>

          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleArchivage}
              disabled={isPending}
              className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Archivage..." : "Confirmer l'archivage"}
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
