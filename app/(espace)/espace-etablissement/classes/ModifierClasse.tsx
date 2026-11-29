"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { modifierClasse } from "./actions";

type NiveauScolaire = "MATERNAL" | "PRIMARY" | "SECONDARY";

type ModifierClasseProps = {
  classeId: number;
  nomActuel: string;
  niveauActuel: NiveauScolaire | null;
};

export default function ModifierClasse({
  classeId,
  nomActuel,
  niveauActuel,
}: ModifierClasseProps) {
  const router = useRouter();

  const [ouvert, setOuvert] = useState(false);
  const [nom, setNom] = useState(nomActuel);
  const [niveau, setNiveau] = useState<NiveauScolaire | "">(niveauActuel ?? "");
  const [message, setMessage] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setEnCours(true);

    try {
      const resultat = await modifierClasse(
        classeId,
        nom,
        niveau as NiveauScolaire,
      );

      setMessage(resultat.message);

      if (resultat.success) {
        setOuvert(false);
        router.refresh();
      }
    } catch {
      setMessage("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setEnCours(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => {
          setOuvert(!ouvert);
          setNom(nomActuel);
          setNiveau(niveauActuel ?? "");
          setMessage("");
        }}
        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0352E6] transition hover:bg-[#E2EEFE]"
      >
        Modifier
      </button>

      {ouvert && (
        <form onSubmit={envoyer} className="mt-4 space-y-3">
          <div>
            <label className="block text-sm font-medium text-[#102D63]">
              Nouveau nom
            </label>

            <input
              type="text"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              maxLength={50}
              required
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-[#0352E6]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#102D63]">
              Niveau scolaire
            </label>

            <select
              value={niveau}
              onChange={(e) => setNiveau(e.target.value as NiveauScolaire | "")}
              required
              className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-[#0352E6]"
            >
              <option value="">Sélectionner un niveau</option>
              <option value="MATERNAL">Maternelle</option>
              <option value="PRIMARY">Primaire</option>
              <option value="SECONDARY">Secondaire</option>
            </select>
          </div>

          {message && <p className="text-xs text-slate-600">{message}</p>}

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!nom.trim() || !niveau || enCours}
              className="rounded-lg bg-[#0352E6] px-3 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              {enCours ? "Enregistrement..." : "Enregistrer"}
            </button>

            <button
              type="button"
              onClick={() => {
                setOuvert(false);
                setMessage("");
              }}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600"
            >
              Annuler
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
