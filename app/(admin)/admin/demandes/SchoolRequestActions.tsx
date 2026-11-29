"use client";

import { useState, useTransition } from "react";
import { approveSchoolRequest, rejectSchoolRequest } from "./actions";

type Props = {
  requestId: number;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function SchoolRequestActions({ requestId }: Props) {
  const [showRejectionForm, setShowRejectionForm] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleApprove(formData: FormData) {
    setAlert(null);

    startTransition(async () => {
      const result = await approveSchoolRequest(formData);
      setAlert(result);
    });
  }

  function handleReject(formData: FormData) {
    setAlert(null);

    startTransition(async () => {
      const result = await rejectSchoolRequest(formData);
      setAlert(result);

      if (result.success) {
        setShowRejectionForm(false);
      }
    });
  }

  return (
    <div className="mt-4 space-y-3">
      {/* Message de résultat */}
      {alert && (
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-xl border p-4 text-sm ${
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

      {/* Bouton d'approbation */}
      <form action={handleApprove}>
        <input type="hidden" name="requestId" value={requestId} />

        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-green-600 px-4 py-2 font-medium text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Traitement..." : "Approuver"}
        </button>
      </form>

      {/* Bouton pour afficher le formulaire de rejet */}
      {!showRejectionForm && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setAlert(null);
            setShowRejectionForm(true);
          }}
          className="rounded-lg bg-red-600 px-4 py-2 font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
        >
          Rejeter la demande
        </button>
      )}

      {/* Formulaire de justification */}
      {showRejectionForm && (
        <form
          action={handleReject}
          className="space-y-3 rounded-xl border border-red-100 bg-red-50 p-4"
        >
          <input type="hidden" name="requestId" value={requestId} />

          <div>
            <label
              htmlFor={`reviewNote-${requestId}`}
              className="mb-2 block text-sm font-medium text-red-800"
            >
              Motif du rejet
            </label>

            <textarea
              id={`reviewNote-${requestId}`}
              name="reviewNote"
              required
              rows={3}
              placeholder="Expliquez pourquoi cette demande est rejetée..."
              className="w-full rounded-lg border border-red-200 bg-white p-3 text-sm outline-none focus:border-red-500"
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isPending}
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {isPending ? "Traitement..." : "Confirmer le rejet"}
            </button>

            <button
              type="button"
              disabled={isPending}
              onClick={() => setShowRejectionForm(false)}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
