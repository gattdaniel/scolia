"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { reactiverMatiere } from "./actions";

type Props = {
  matiereId: number;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function ReactiverMatiere({ matiereId }: Props) {
  const router = useRouter();

  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleReactivation() {
    setAlert(null);

    startTransition(async () => {
      const result = await reactiverMatiere(matiereId);

      setAlert(result);

      if (result.success) {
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

      <button
        type="button"
        onClick={handleReactivation}
        disabled={isPending}
        className="rounded-lg border border-green-200 px-3 py-2 text-xs font-semibold text-green-700 transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Réactivation..." : "Réactiver"}
      </button>
    </div>
  );
}
