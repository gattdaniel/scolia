"use client";

import { useMemo, useState, useTransition } from "react";
import { creerReservationWhatsApp } from "./actions";

type FourniturePack = {
  id: number;
  label: string;
  details: string | null;
  quantity: number;
  isOptional: boolean;
  productName: string | null;
  prixUnitaire: number | null;
};

type CompositionPackProps = {
  listId: number;
  fournitures: FourniturePack[];
};

export default function CompositionPack({
  listId,
  fournitures,
}: CompositionPackProps) {
  const [quantites, setQuantites] = useState<Record<number, string>>(() => {
    const initial: Record<number, string> = {};

    fournitures.forEach((article) => {
      initial[article.id] =
        !article.isOptional &&
        article.productName !== null &&
        article.prixUnitaire !== null
          ? String(article.quantity)
          : "0";
    });

    return initial;
  });

  const [parentName, setParentName] = useState("");
  const [parentPhone, setParentPhone] = useState("");
  const [messageErreur, setMessageErreur] = useState("");

  const [isPending, startTransition] = useTransition();

  const fournituresDisponibles = fournitures.filter(
    (article) =>
      article.productName !== null &&
      article.prixUnitaire !== null &&
      article.prixUnitaire > 0,
  );

  const fournituresSansPrix = fournitures.filter(
    (article) => article.productName !== null && article.prixUnitaire === null,
  );

  const fournituresSansProduit = fournitures.filter(
    (article) => article.productName === null,
  );

  function obtenirQuantite(id: number) {
    const valeur = Number.parseInt(quantites[id] ?? "0", 10);

    if (!Number.isFinite(valeur)) {
      return 0;
    }

    return Math.max(0, Math.min(99, valeur));
  }

  const total = useMemo(() => {
    return fournituresDisponibles.reduce((somme, article) => {
      const valeur = Number.parseInt(quantites[article.id] ?? "0", 10);

      const quantite = Number.isFinite(valeur)
        ? Math.max(0, Math.min(99, valeur))
        : 0;

      return somme + quantite * (article.prixUnitaire ?? 0);
    }, 0);
  }, [fournituresDisponibles, quantites]);

  const nombreArticles = fournituresDisponibles.reduce(
    (somme, article) => somme + obtenirQuantite(article.id),
    0,
  );

  function modifierQuantite(id: number, valeur: string) {
    if (valeur !== "" && !/^\d+$/.test(valeur)) {
      return;
    }

    if (valeur !== "") {
      const nombre = Number.parseInt(valeur, 10);

      if (nombre > 99) {
        valeur = "99";
      }
    }

    setQuantites((precedentes) => ({
      ...precedentes,
      [id]: valeur,
    }));
  }

  function formaterPrix(prix: number) {
    return new Intl.NumberFormat("fr-FR", {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(prix);
  }

  function reserverSurWhatsApp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessageErreur("");

    const nom = parentName.trim();
    const telephone = parentPhone.replace(/\s+/g, "").trim();

    if (nom.length < 2) {
      setMessageErreur("Veuillez renseigner votre nom complet.");
      return;
    }

    if (!/^\+?[0-9]{8,15}$/.test(telephone)) {
      setMessageErreur("Veuillez renseigner un numéro de téléphone valide.");
      return;
    }

    const articlesSelectionnes = fournituresDisponibles
      .map((article) => ({
        supplyItemId: article.id,
        quantity: obtenirQuantite(article.id),
      }))
      .filter((article) => article.quantity > 0);

    if (articlesSelectionnes.length === 0) {
      setMessageErreur("Veuillez sélectionner au moins un produit Scolia.");
      return;
    }

    startTransition(async () => {
      try {
        const resultat = await creerReservationWhatsApp({
          listId,
          parentName: nom,
          parentPhone: telephone,
          items: articlesSelectionnes,
        });

        if (!resultat.success) {
          setMessageErreur(resultat.message);
          return;
        }

        // La réservation est enregistrée.
        // On ouvre ensuite WhatsApp avec le message prérempli.
        window.location.assign(resultat.whatsappUrl);
      } catch (error) {
        console.error("Erreur lors de la réservation :", error);

        setMessageErreur("Une erreur est survenue. Veuillez réessayer.");
      }
    });
  }

  return (
    <section className="mt-8 overflow-hidden rounded-xl border border-[#DCE7F7] bg-white shadow-[0_5px_18px_rgba(16,45,99,0.07)]">
      <div className="border-b border-[#DCE7F7] bg-[#F3F6FC] px-5 py-5 sm:px-7">
        <p className="text-xs font-bold uppercase tracking-wide text-[#1764E8]">
          Service Scolia
        </p>

        <h2 className="mt-1 text-xl font-extrabold text-[#102D63]">
          Composer mon pack de fournitures
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-[#526783]">
          Sélectionnez les produits commercialisés par Scolia dont vous avez
          besoin. Vous pouvez ajuster les quantités ou retirer certains articles
          de votre composition.
        </p>
      </div>

      <div className="space-y-5 p-5 sm:p-7">
        {fournituresDisponibles.length === 0 && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 text-center">
            <p className="text-sm font-semibold text-[#102D63]">
              Aucun produit disponible pour composer ce pack.
            </p>

            <p className="mt-1 text-xs text-[#526783]">
              Aucun produit associé à cette liste ne dispose actuellement d&apos;un
              prix de vente disponible.
            </p>
          </div>
        )}

        {fournituresDisponibles.map((article) => {
          const quantite = obtenirQuantite(article.id);
          const sousTotal = quantite * (article.prixUnitaire ?? 0);

          return (
            <div
              key={article.id}
              className={`rounded-lg border p-4 ${
                quantite > 0
                  ? "border-[#BFD5FA] bg-[#F8FAFF]"
                  : "border-slate-200 bg-white"
              }`}
            >
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-[#102D63]">
                      {article.label}
                    </h3>

                    {article.isOptional && (
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-[10px] font-semibold text-amber-800">
                        Optionnel
                      </span>
                    )}
                  </div>

                  {article.productName && (
                    <p className="mt-1 text-xs text-[#526783]">
                      Produit Scolia : {article.productName}
                    </p>
                  )}

                  {article.details && (
                    <p className="mt-1 text-xs text-[#526783]">
                      {article.details}
                    </p>
                  )}

                  <p className="mt-2 text-xs font-medium text-[#1764E8]">
                    Prix unitaire : {formaterPrix(article.prixUnitaire ?? 0)}{" "}
                    FCFA
                  </p>

                  <p className="mt-1 text-[11px] text-slate-500">
                    Quantité demandée par l&apos;établissement : {article.quantity}
                  </p>
                </div>

                <div className="flex items-center gap-3 sm:flex-col sm:items-end">
                  <label
                    htmlFor={`quantite-${article.id}`}
                    className="text-xs font-semibold text-[#526783]"
                  >
                    Quantité
                  </label>

                  <input
                    id={`quantite-${article.id}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={quantites[article.id] ?? "0"}
                    onChange={(event) =>
                      modifierQuantite(article.id, event.target.value)
                    }
                    onBlur={() => {
                      if (quantites[article.id] === "") {
                        modifierQuantite(article.id, "0");
                      }
                    }}
                    aria-label={`Quantité de ${article.label}`}
                    className="w-20 rounded-lg border border-[#CBD8EB] bg-white px-3 py-2 text-center text-sm font-bold text-[#102D63] outline-none focus:border-[#1764E8] focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div className="mt-3 flex justify-between border-t border-[#E1EAF7] pt-3 text-xs">
                <span className="text-[#526783]">Sous-total</span>

                <strong className="text-[#102D63]">
                  {formaterPrix(sousTotal)} FCFA
                </strong>
              </div>
            </div>
          );
        })}

        {fournituresSansPrix.length > 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <h3 className="text-sm font-bold text-amber-900">
              Produits Scolia momentanément indisponibles
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              Ces produits sont associés à des fournitures de l&apos;établissement,
              mais leur prix de vente n&apos;est pas encore disponible. Ils ne
              peuvent pas être réservés pour le moment.
            </p>

            <ul className="mt-3 list-inside list-disc space-y-1 text-xs text-amber-900">
              {fournituresSansPrix.map((article) => (
                <li key={article.id}>
                  {article.label} — {article.productName}
                </li>
              ))}
            </ul>
          </div>
        )}

        {fournituresSansProduit.length > 0 && (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-bold text-[#102D63]">
              Autres fournitures de la liste
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-[#526783]">
              Ces fournitures restent présentes dans la liste complète de
              l&apos;établissement. Elles ne sont pas commercialisées par Scolia et
              ne seront donc pas incluses dans votre réservation WhatsApp.
            </p>

            <ul className="mt-3 list-inside list-disc space-y-1 text-xs text-[#526783]">
              {fournituresSansProduit.map((article) => (
                <li key={article.id}>{article.label}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-xl bg-[#102D63] p-5 text-white">
          <div className="flex items-center justify-between gap-3">
            <span className="text-sm text-blue-100">
              Nombre total de produits sélectionnés
            </span>

            <strong className="text-lg">{nombreArticles}</strong>
          </div>

          <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/20 pt-3">
            <span className="text-sm font-semibold">Montant estimé</span>

            <strong className="text-2xl">{formaterPrix(total)} FCFA</strong>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-blue-100">
            Seuls les produits commercialisés par Scolia et sélectionnés
            ci-dessus seront inclus dans votre réservation.
          </p>
        </div>

        {fournituresDisponibles.length > 0 && (
          <form onSubmit={reserverSurWhatsApp} className="space-y-4">
            <div className="border-b border-[#E1EAF7] pb-3">
              <h3 className="font-bold text-[#102D63]">Vos coordonnées</h3>

              <p className="mt-1 text-xs text-[#526783]">
                Ces informations permettront à Scolia de traiter votre demande
                de réservation.
              </p>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="parentName"
                className="block text-xs font-semibold text-[#526783]"
              >
                Nom complet
              </label>

              <input
                id="parentName"
                type="text"
                autoComplete="name"
                maxLength={100}
                required
                value={parentName}
                onChange={(event) => setParentName(event.target.value)}
                placeholder="Votre nom et prénom"
                className="w-full rounded-lg border border-[#CBD8EB] bg-white px-3 py-3 text-sm text-[#102D63] outline-none focus:border-[#1764E8] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="parentPhone"
                className="block text-xs font-semibold text-[#526783]"
              >
                Numéro de téléphone
              </label>

              <input
                id="parentPhone"
                type="tel"
                autoComplete="tel"
                required
                value={parentPhone}
                onChange={(event) => setParentPhone(event.target.value)}
                placeholder="Ex. 6XXXXXXXX"
                className="w-full rounded-lg border border-[#CBD8EB] bg-white px-3 py-3 text-sm text-[#102D63] outline-none focus:border-[#1764E8] focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {messageErreur && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
              >
                {messageErreur}
              </div>
            )}

            <button
              type="submit"
              disabled={isPending || nombreArticles === 0}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#15803D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isPending ? (
                "Enregistrement de votre réservation..."
              ) : (
                <>
                  <svg
                    viewBox="0 0 24 24"
                    fill="currentColor"
                    className="h-5 w-5"
                    aria-hidden="true"
                  >
                    <path d="M20.52 3.48A11.87 11.87 0 0 0 12.06 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.15 1.6 5.97L.05 24l6.27-1.64a11.9 11.9 0 0 0 5.74 1.47h.01c6.56 0 11.9-5.34 11.9-11.9 0-3.18-1.24-6.17-3.45-8.45ZM12.07 21.8a9.9 9.9 0 0 1-5.05-1.39l-.36-.21-3.72.97.99-3.63-.24-.37a9.85 9.85 0 0 1-1.52-5.27c0-5.46 4.45-9.9 9.91-9.9a9.84 9.84 0 0 1 7.01 2.9 9.84 9.84 0 0 1 2.9 7.01c0 5.46-4.45 9.9-9.92 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.47-.89-.8-1.49-1.78-1.66-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.48-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.5 1.7.64.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2.01-1.42.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" />
                  </svg>
                  Réserver sur WhatsApp
                </>
              )}
            </button>

            <p className="text-center text-[11px] leading-relaxed text-[#526783]">
              Votre réservation sera enregistrée avant l&apos;ouverture de WhatsApp.
              Vous devrez ensuite envoyer le message prérempli pour transmettre
              votre demande à Scolia.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
