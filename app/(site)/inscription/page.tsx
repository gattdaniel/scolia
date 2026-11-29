"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signUp } from "@/lib/auth-client";

export default function InscriptionPage() {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);

    const f = new FormData(e.currentTarget);
    const motdepasse = String(f.get("motdepasse"));
    const confirmation = String(f.get("confirmation"));

    if (motdepasse !== confirmation) {
      setErreur("Les mots de passe ne correspondent pas.");
      setEnCours(false);
      return;
    }
    const res = await signUp.email({
      name: String(f.get("nom")),
      email: String(f.get("email")),
      password: String(f.get("motdepasse")),
    });

    setEnCours(false);
    if (res.error) setErreur(res.error.message ?? "Une erreur est survenue.");
    else router.push("/espaceEtablissement");
  }

  const champ =
    "mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm text-navy shadow-sm focus:border-brand focus:outline-none";

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <h1 className="text-2xl font-extrabold text-navy">
        Créer un compte établissement
      </h1>
      <p className="mt-2 text-sm text-ink">
        Ce compte vous permet de publier les listes de votre établissement.
      </p>

      <form
        onSubmit={envoyer}
        className="mt-6 space-y-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
      >
        <label className="block text-sm font-semibold text-ink">
          Nom complet
          <input name="nom" required autoComplete="name" className={champ} />
        </label>

        <label className="block text-sm font-semibold text-ink">
          Adresse e-mail
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className={champ}
          />
        </label>

        <label className="block text-sm font-semibold text-ink">
          Mot de passe
          <input
            name="motdepasse"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className={champ}
          />
        </label>

        <label className="block text-sm font-semibold text-ink">
          Confirmer le mot de passe
          <input
            name="confirmation"
            type="password"
            required
            autoComplete="new-password"
            className={champ}
          />
        </label>

        {erreur && (
          <p
            role="alert"
            className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700"
          >
            {erreur}
          </p>
        )}

        <button
          type="submit"
          disabled={enCours}
          className="w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white shadow-md hover:bg-brand-dark disabled:opacity-60"
        >
          {enCours ? "Création du compte…" : "Créer mon compte"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-ink">
        Déjà un compte ?{" "}
        <Link
          href="/connexion"
          className="font-semibold text-brand hover:underline"
        >
          Se connecter
        </Link>
      </p>
    </main>
  );
}
