"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { creerClasse } from "./actions";

type NiveauScolaire = "MATERNAL" | "PRIMARY" | "SECONDARY";

export default function ClasseFormulaire() {
  const router = useRouter();

  const [ouvert, setOuvert] = useState(false);
  const [nom, setNom] = useState("");
  const [niveau, setNiveau] = useState<NiveauScolaire | "">("");
  const [message, setMessage] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setEnCours(true);

    try {
      const resultat = await creerClasse(nom, niveau as NiveauScolaire);

      setMessage(resultat.message);

      if (resultat.success) {
        setNom("");
        setNiveau("");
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
          setMessage("");
        }}
        className="rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0242bd]"
      >
        {ouvert ? "Fermer" : "+ Ajouter une classe"}
      </button>

      {message && (
        <p className="mt-4 text-sm font-medium text-[#102D63]">{message}</p>
      )}

      {ouvert && (
        <form
          onSubmit={envoyer}
          className="mt-5 max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h3 className="text-lg font-bold text-[#102D63]">Nouvelle classe</h3>

          <label className="mt-5 block text-sm font-medium text-slate-700">
            Niveau scolaire
          </label>

          <select
            value={niveau}
            onChange={(e) => setNiveau(e.target.value as NiveauScolaire | "")}
            required
            className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#0352E6]"
          >
            <option value="">Sélectionner un niveau</option>
            <option value="MATERNAL">Maternelle</option>
            <option value="PRIMARY">Primaire</option>
            <option value="SECONDARY">Secondaire</option>
          </select>

          <label className="mt-5 block text-sm font-medium text-slate-700">
            Nom de la classe
          </label>

          <input
            type="text"
            value={nom}
            onChange={(e) => setNom(e.target.value)}
            placeholder="Ex. : SIL, CP, CE1, 6e..."
            maxLength={50}
            required
            className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#0352E6]"
          />

          <p className="mt-2 text-xs text-slate-500">
            Saisissez librement le nom de la classe.
          </p>

          <button
            type="submit"
            disabled={!nom.trim() || !niveau || enCours}
            className="mt-5 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#0242bd] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {enCours ? "Enregistrement..." : "Enregistrer la classe"}
          </button>
        </form>
      )}
    </div>
  );
}
