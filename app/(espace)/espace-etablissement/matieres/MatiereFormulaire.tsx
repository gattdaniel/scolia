"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { creerMatiere } from "./actions";

type Props = {
  classeId: number;
};

type AlertState = {
  success: boolean;
  message: string;
} | null;

export default function MatiereFormulaire({ classeId }: Props) {
  const router = useRouter();

  const [ouvert, setOuvert] = useState(false);
  const [nom, setNom] = useState("");
  const [alert, setAlert] = useState<AlertState>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAlert(null);

    startTransition(async () => {
      const result = await creerMatiere(classeId, nom);

      setAlert(result);

      if (result.success) {
        setNom("");
        setOuvert(false);
        router.refresh();
      }
    });
  }

  return (
    <div className="mt-4">
      {!ouvert && (
        <button
          type="button"
          onClick={() => {
            setAlert(null);
            setOuvert(true);
          }}
          className="rounded-xl bg-[#0352E6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0242BD]"
        >
          + Ajouter une matière
        </button>
      )}

      {alert && (
        <div
          role="alert"
          aria-live="polite"
          className={`mb-3 rounded-xl border p-3 text-sm ${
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

      {ouvert && (
        <form
          onSubmit={handleSubmit}
          className="max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
        >
          <div>
            <label
              htmlFor="nom-matiere"
              className="mb-1 block text-sm font-semibold text-[#102D63]"
            >
              Nom de la matière
            </label>

            <input
              id="nom-matiere"
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              placeholder="Ex. Mathématiques"
              maxLength={50}
              required
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-[#102D63] outline-none transition focus:border-[#0352E6] focus:ring-2 focus:ring-[#0352E6]/10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={isPending || !nom.trim()}
              className="rounded-lg bg-[#0352E6] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0242BD] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? "Enregistrement..." : "Enregistrer"}
            </button>

            <button
              type="button"
              onClick={() => {
                setOuvert(false);
                setNom("");
                setAlert(null);
              }}
              disabled={isPending}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Annuler
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
