"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "@/lib/auth-client";

export default function ConnexionPage() {
  const router = useRouter();
  const [erreur, setErreur] = useState<string | null>(null);
  const [enCours, setEnCours] = useState(false);

  async function envoyer(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErreur(null);
    setEnCours(true);

    try {
      const f = new FormData(e.currentTarget);

      const res = await signIn.email({
        email: String(f.get("email")),
        password: String(f.get("motdepasse")),
      });

      if (res.error) {
        setErreur(res.error.message ?? "Une erreur est survenue.");
        return;
      }

      // Récupérer la destination définie par le serveur
      const reponse = await fetch("/api/auth/destination", {
        method: "GET",
        cache: "no-store",
      });

      const donnees = await reponse.json();

      if (!reponse.ok && !donnees.destination) {
        throw new Error("Impossible de déterminer votre espace.");
      }

      router.push(donnees.destination);
    } catch {
      setErreur("Une erreur est survenue pendant la connexion.");
    } finally {
      setEnCours(false);
    }
  }

  const champ =
    "mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm text-navy shadow-sm focus:border-brand focus:outline-none";

  return (
    <main className="mx-auto w-full max-w-md flex-1 px-4 py-12">
      <h1 className="text-2xl font-extrabold text-navy">
        Espace établissement
      </h1>

      <p className="mt-2 text-sm text-ink">
        Connectez-vous pour gérer les listes de votre établissement.
      </p>

      <form
        onSubmit={envoyer}
        className="mt-6 space-y-4 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm"
      >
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
            autoComplete="current-password"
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
          {enCours ? "Connexion…" : "Se connecter"}
        </button>
      </form>

      <p className="mt-4 text-center text-sm text-ink">
        Pas encore de compte ?{" "}
        <Link
          href="/inscription"
          className="font-semibold text-brand hover:underline"
        >
          Créer un compte
        </Link>
      </p>
    </main>
  );
}
