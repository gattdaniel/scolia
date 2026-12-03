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
            ? "inline-flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-red-700 hover:shadow-md"
            : "inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark hover:shadow-md"
        }
      >
        <span aria-hidden="true">{isActive ? "⛔" : "✓"}</span>

        {isActive
          ? "Suspendre cet établissement"
          : "Réactiver cet établissement"}
      </button>

      {showConfirmation && (
        <div
          className={`mt-5 rounded-2xl border p-5 shadow-sm ${
            isActive
              ? "border-red-100 bg-red-50/70"
              : "border-blue-100 bg-blue-50/70"
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${
                isActive ? "bg-red-100 text-red-700" : "bg-blue-100 text-brand"
              }`}
            >
              {isActive ? "!" : "✓"}
            </span>

            <div>
              <h3
                className={`font-extrabold ${
                  isActive ? "text-red-800" : "text-navy"
                }`}
              >
                {isActive
                  ? "Confirmer la suspension"
                  : "Confirmer la réactivation"}
              </h3>

              <p className="mt-2 text-sm leading-6 text-ink">
                {isActive
                  ? "Confirmez-vous la suspension de cet établissement sur Scolia ? Son accès à la plateforme sera désactivé."
                  : "Confirmez-vous la réactivation de cet établissement sur Scolia ? Son accès à la plateforme sera rétabli."}
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 pl-0 sm:pl-[52px]">
            <form
              action={async (formData) => {
                setShowConfirmation(false);
                await action(formData);
              }}
            >
              <input type="hidden" name="schoolId" value={schoolId} />

              <button
                type="submit"
                className={
                  isActive
                    ? "rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-red-700"
                    : "rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark"
                }
              >
                Oui, {isActive ? "suspendre" : "réactiver"}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setShowConfirmation(false)}
              className="rounded-xl border border-blue-100 bg-white px-5 py-2.5 text-sm font-semibold text-ink transition hover:border-brand hover:bg-blue-50 hover:text-brand"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
