"use client";

import { useState, useTransition } from "react";
import { approveMembership, rejectMembership } from "./actions";

type Props = {
  membershipId: number;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function MembershipActions({ membershipId }: Props) {
  const [showRejectionForm, setShowRejectionForm] = useState(false);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleApprove(formData: FormData) {
    setAlert(null);

    startTransition(async () => {
      const result = await approveMembership(formData);
      setAlert(result);
    });
  }

  function handleReject(formData: FormData) {
    setAlert(null);

    startTransition(async () => {
      const result = await rejectMembership(formData);
      setAlert(result);

      if (result.success) {
        setShowRejectionForm(false);
      }
    });
  }

  return (
    <div className="mt-5 flex flex-wrap gap-3">
      {/* Alerte de résultat */}
      {alert && (
        <div
          role="alert"
          aria-live="polite"
          className={`w-full rounded-xl border p-4 text-sm ${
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

      {/* Accepter la demande */}
      <form action={handleApprove}>
        <input type="hidden" name="membershipId" value={membershipId} />

        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending ? "Traitement..." : "Accepter"}
        </button>
      </form>

      {/* Afficher le formulaire de refus */}
      {!showRejectionForm && (
        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            setAlert(null);
            setShowRejectionForm(true);
          }}
          className="rounded-xl border border-red-200 px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
        >
          Refuser
        </button>
      )}

      {/* Formulaire de justification */}
      {showRejectionForm && (
        <div className="w-full rounded-xl border border-red-100 bg-red-50 p-4">
          <form action={handleReject}>
            <input type="hidden" name="membershipId" value={membershipId} />

            <label
              htmlFor={`observation-${membershipId}`}
              className="mb-2 block text-sm font-semibold text-red-800"
            >
              Motif du refus
            </label>

            <textarea
              id={`observation-${membershipId}`}
              name="observation"
              required
              rows={3}
              placeholder="Expliquez pourquoi cette demande est refusée..."
              className="w-full rounded-xl border border-red-200 bg-white p-3 text-sm outline-none focus:border-red-400"
            />

            <div className="mt-4 flex gap-3">
              <button
                type="submit"
                disabled={isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
              >
                {isPending ? "Traitement..." : "Confirmer le refus"}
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
        </div>
      )}
    </div>
  );
}
