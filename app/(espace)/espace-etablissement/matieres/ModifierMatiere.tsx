"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { modifierMatiere } from "./actions";

type Props = {
  matiereId: number;
  nomActuel: string;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function ModifierMatiere({ matiereId, nomActuel }: Props) {
  const router = useRouter();

  const [ouvert, setOuvert] = useState(false);
  const [nom, setNom] = useState(nomActuel);
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAlert(null);

    startTransition(async () => {
      const result = await modifierMatiere(matiereId, nom);

      setAlert(result);

      if (result.success) {
        setOuvert(false);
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

      {!ouvert && (
        <button
          type="button"
          onClick={() => {
            setAlert(null);
            setNom(nomActuel);
            setOuvert(true);
          }}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0352E6] transition hover:bg-[#E2EEFE]"
        >
          Modifier
        </button>
      )}

      {ouvert && (
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div>
            <label
              htmlFor={`nom-matiere-${matiereId}`}
              className="mb-1 block text-sm font-semibold text-[#102D63]"
            >
              Nouveau nom
            </label>

            <input
              id={`nom-matiere-${matiereId}`}
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              maxLength={50}
              required
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-[#102D63] outline-none focus:border-[#0352E6]"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={isPending || !nom.trim()}
              className="rounded-lg bg-[#0352E6] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[#0242BD] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Enregistrement..." : "Enregistrer"}
            </button>

            <button
              type="button"
              onClick={() => {
                setOuvert(false);
                setNom(nomActuel);
                setAlert(null);
              }}
              disabled={isPending}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-white"
            >
              Annuler
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
