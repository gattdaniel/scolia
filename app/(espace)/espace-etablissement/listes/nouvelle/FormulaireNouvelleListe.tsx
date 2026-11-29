"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { creerListe } from "./actions";

type Classe = {
  id: number;
  name: string;
};

type Props = {
  classes: Classe[];
};

export default function FormulaireNouvelleListe({ classes }: Props) {
  const router = useRouter();

  const [classId, setClassId] = useState("");
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");

    if (!classId) {
      setMessage("Veuillez sélectionner une classe.");
      return;
    }

    startTransition(async () => {
      try {
        const resultat = await creerListe(Number(classId));

        setMessage(resultat.message);

        if (resultat.success && resultat.listId) {
          router.push(`/espace-etablissement/listes/${resultat.listId}`);
          router.refresh();
        }
      } catch {
        setMessage("Une erreur est survenue lors de la création de la liste.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="classe"
          className="mb-2 block text-sm font-medium text-slate-700"
        >
          Classe
        </label>

        {classes.length > 0 ? (
          <select
            id="classe"
            value={classId}
            onChange={(event) => setClassId(event.target.value)}
            disabled={isPending}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#0352E6] focus:ring-2 focus:ring-blue-100"
          >
            <option value="">Sélectionnez une classe</option>

            {classes.map((classe) => (
              <option key={classe.id} value={classe.id}>
                {classe.name}
              </option>
            ))}
          </select>
        ) : (
          <p className="rounded-lg bg-amber-50 p-4 text-sm text-amber-700">
            Aucune classe active n&apos;est disponible. Créez d&apos;abord une classe.
          </p>
        )}
      </div>

      {message && (
        <p
          role="status"
          className="rounded-lg bg-blue-50 p-3 text-sm text-[#102D63]"
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending || classes.length === 0}
        className="rounded-lg bg-[#0352E6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0242bd] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {isPending ? "Création en cours..." : "Créer la liste"}
      </button>
    </form>
  );
}
