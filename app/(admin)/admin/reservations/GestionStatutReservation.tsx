
"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { modifierStatutReservation } from "./actions";

type StatutReservation =
  | "PENDING"
  | "CONFIRMED"
  | "CANCELLED"
  | "FULFILLED";

type Props = {
  reservationId: number;
  status: StatutReservation;
};

export default function GestionStatutReservation({
  reservationId,
  status,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");
  const [messageSuccess, setMessageSuccess] = useState(false);

  const modifierStatut = (nouveauStatut: "CONFIRMED" | "CANCELLED" | "FULFILLED") => {
    setMessage("");

    startTransition(async () => {
      const resultat = await modifierStatutReservation(
        reservationId,
        nouveauStatut,
      );

      setMessage(resultat.message);
      setMessageSuccess(resultat.success);

      if (resultat.success) {
        router.refresh();
      }
    });
  };

  const boutonClass =
    "rounded-lg px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50";

  return (
    <div className="min-w-[180px] space-y-2">
      {status === "PENDING" && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => modifierStatut("CONFIRMED")}
            className={`${boutonClass} bg-emerald-600 text-white hover:bg-emerald-700`}
          >
            Confirmer
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => modifierStatut("CANCELLED")}
            className={`${boutonClass} border border-red-200 text-red-600 hover:bg-red-50`}
          >
            Annuler
          </button>
        </div>
      )}

      {status === "CONFIRMED" && (
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={isPending}
            onClick={() => modifierStatut("FULFILLED")}
            className={`${boutonClass} bg-emerald-600 text-white hover:bg-emerald-700`}
          >
            Marquer comme traitée
          </button>

          <button
            type="button"
            disabled={isPending}
            onClick={() => modifierStatut("CANCELLED")}
            className={`${boutonClass} border border-red-200 text-red-600 hover:bg-red-50`}
          >
            Annuler
          </button>
        </div>
      )}

      {(status === "CANCELLED" || status === "FULFILLED") && (
        <span className="text-xs text-ink">
          Aucune action disponible
        </span>
      )}

      {isPending && (
        <p className="text-xs text-ink">Mise à jour en cours...</p>
      )}

      {message && (
        <p
          className={`text-xs font-medium ${
            messageSuccess ? "text-emerald-700" : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
