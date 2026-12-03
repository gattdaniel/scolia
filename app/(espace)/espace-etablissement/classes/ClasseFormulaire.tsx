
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

  function fermer() {
    if (enCours) return;

    setOuvert(false);
    setMessage("");
  }

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!nom.trim() || !niveau || enCours) return;

    setMessage("");
    setEnCours(true);

    try {
      const resultat = await creerClasse(
        nom.trim(),
        niveau as NiveauScolaire,
      );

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
    <>
      {/* Bouton d'ouverture */}
      <button
        type="button"
        onClick={() => {
          setOuvert(true);
          setMessage("");
        }}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] active:scale-[0.98]"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        Ajouter une classe
      </button>

      {/* Fenêtre modale */}
      {ouvert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#07124F]/45 px-4 py-8 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) fermer();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="titre-nouvelle-classe"
            className="relative my-auto w-full max-w-lg overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_25px_80px_rgba(7,18,79,0.22)]"
          >
            {/* Bandeau */}
            <div className="h-1.5 bg-gradient-to-r from-[#0352E6] via-[#4B91F5] to-[#0352E6]" />

            <div className="p-6 sm:p-8">
              {/* En-tête */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0352E6]">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="h-6 w-6"
                      aria-hidden="true"
                    >
                      <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z" />
                      <path d="M8 4v16M12 9h4M12 13h4" />
                    </svg>
                  </div>

                  <h2
                    id="titre-nouvelle-classe"
                    className="mt-4 text-xl font-extrabold text-[#07124F]"
                  >
                    Ajouter une classe
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[#64769A]">
                    Renseignez le niveau scolaire et le nom de la nouvelle
                    classe de votre établissement.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fermer}
                  disabled={enCours}
                  aria-label="Fermer la fenêtre"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[#8290AA] transition hover:bg-slate-100 hover:text-[#102D63] disabled:opacity-40"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="m18 6-12 12M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Message */}
              {message && (
                <div
                  role="alert"
                  className="mt-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
                >
                  {message}
                </div>
              )}

              {/* Formulaire */}
              <form onSubmit={envoyer} className="mt-7 space-y-5">
                <div>
                  <label
                    htmlFor="niveau-classe"
                    className="mb-2 block text-sm font-bold text-[#193B79]"
                  >
                    Niveau scolaire
                  </label>

                  <select
                    id="niveau-classe"
                    value={niveau}
                    onChange={(e) =>
                      setNiveau(e.target.value as NiveauScolaire | "")
                    }
                    required
                    disabled={enCours}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm text-[#193B79] outline-none transition focus:border-[#0352E6] focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
                  >
                    <option value="">Sélectionner un niveau</option>
                    <option value="MATERNAL">Maternelle</option>
                    <option value="PRIMARY">Primaire</option>
                    <option value="SECONDARY">Secondaire</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="nom-classe"
                    className="mb-2 block text-sm font-bold text-[#193B79]"
                  >
                    Nom de la classe
                  </label>

                  <input
                    id="nom-classe"
                    type="text"
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                    placeholder="Ex. : SIL, CP, CE1, 6e..."
                    maxLength={50}
                    required
                    disabled={enCours}
                    className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm text-[#193B79] outline-none transition placeholder:text-[#9AA9C2] focus:border-[#0352E6] focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
                  />

                  <p className="mt-2 text-xs text-[#8290AA]">
                    Saisissez librement le nom de la classe.
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col-reverse gap-3 border-t border-blue-50 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={fermer}
                    disabled={enCours}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#52658E] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    disabled={!nom.trim() || !niveau || enCours}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {enCours ? (
                      <>
                        <svg
                          className="h-4 w-4 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            cx="12"
                            cy="12"
                            r="9"
                            stroke="currentColor"
                            strokeWidth="3"
                            className="opacity-25"
                          />
                          <path
                            d="M21 12a9 9 0 0 0-9-9"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                          />
                        </svg>
                        Enregistrement...
                      </>
                    ) : (
                      "Enregistrer la classe"
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
