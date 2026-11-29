"use client";

import { useState } from "react";
import { suspendSchool, reactivateSchool } from "./actions";

type Props = {
  schoolId: number;
  isActive: boolean;
};

export default function SchoolStatusActions({ schoolId, isActive }: Props) {
  const [showConfirmation, setShowConfirmation] = useState(false);

  const action = isActive ? suspendSchool : reactivateSchool;

  return (
    <div>
      <button
        type="button"
        onClick={() => setShowConfirmation(true)}
        className={
          isActive
            ? "rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
            : "rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark"
        }
      >
        {isActive
          ? "Suspendre cet établissement"
          : "Réactiver cet établissement"}
      </button>

      {showConfirmation && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-sm text-slate-700">
            {isActive
              ? "Confirmez-vous la suspension de cet établissement sur Scolia ?"
              : "Confirmez-vous la réactivation de cet établissement sur Scolia ?"}
          </p>

          <div className="mt-4 flex gap-3">
            <form
              action={async (formData) => {
                setShowConfirmation(false);
                await action(formData);
              }}
            >
              <input type="hidden" name="schoolId" value={schoolId} />

              <button
                type="submit"
                className="rounded-lg bg-brand px-4 py-2 text-sm font-semibold text-white"
              >
                Confirmer
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
