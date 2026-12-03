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

  function fermer() {
    if (isPending) return;

    setOuvert(false);
    setNom("");
    setAlert(null);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!nom.trim() || isPending) return;

    setAlert(null);

    startTransition(async () => {
      try {
        const result = await creerMatiere(classeId, nom.trim());

        setAlert(result);

        if (result.success) {
          setNom("");
          setOuvert(false);
          router.refresh();
        }
      } catch {
        setAlert({
          success: false,
          message: "Une erreur est survenue. Veuillez réessayer.",
        });
      }
    });
  }

  return (
    <>
      {/* Bouton d'ouverture */}
      <button
        type="button"
        onClick={() => {
          setAlert(null);
          setOuvert(true);
        }}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0242BD] active:scale-[0.98]"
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
        Ajouter une matière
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
            aria-labelledby="titre-nouvelle-matiere"
            className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_25px_80px_rgba(7,18,79,0.22)]"
          >
            {/* Bandeau supérieur */}
            <div className="h-1.5 bg-gradient-to-r from-[#0352E6] via-[#4B91F5] to-[#0352E6]" />

            <div className="p-6 sm:p-7">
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
                    id="titre-nouvelle-matiere"
                    className="mt-4 text-xl font-extrabold text-[#07124F]"
                  >
                    Ajouter une matière
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-[#64769A]">
                    Saisissez le nom de la matière à associer à cette classe.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fermer}
                  disabled={isPending}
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

              {/* Alerte */}
              {alert && (
                <div
                  role="alert"
                  aria-live="polite"
                  className={`mt-5 rounded-xl border p-3 text-sm ${
                    alert.success
                      ? "border-green-200 bg-green-50 text-green-800"
                      : "border-amber-200 bg-amber-50 text-amber-800"
                  }`}
                >
                  <p className="font-bold">
                    {alert.success ? "Opération réussie" : "Action impossible"}
                  </p>
                  <p className="mt-1">{alert.message}</p>
                </div>
              )}

              {/* Formulaire */}
              <form onSubmit={handleSubmit} className="mt-7">
                <label
                  htmlFor="nom-matiere"
                  className="mb-2 block text-sm font-bold text-[#193B79]"
                >
                  Nom de la matière
                </label>

                <input
                  id="nom-matiere"
                  type="text"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  placeholder="Ex. : Mathématiques"
                  maxLength={50}
                  required
                  disabled={isPending}
                  autoFocus
                  className="w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm text-[#193B79] outline-none transition placeholder:text-[#9AA9C2] focus:border-[#0352E6] focus:ring-4 focus:ring-blue-100 disabled:opacity-60"
                />

                <p className="mt-2 text-xs text-[#8290AA]">
                  La matière sera associée uniquement à la classe concernée.
                </p>

                {/* Actions */}
                <div className="mt-7 flex flex-col-reverse gap-3 border-t border-blue-50 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={fermer}
                    disabled={isPending}
                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-[#52658E] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Annuler
                  </button>

                  <button
                    type="submit"
                    disabled={isPending || !nom.trim()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isPending ? (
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
                      "Enregistrer la matière"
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
