"use client";

import { useState } from "react";
import { updateCommercialMargin } from "./actions";

type Props = {
  initialMargin: number;
};

export default function MarginSettingsForm({ initialMargin }: Props) {
  const [margin, setMargin] = useState(String(initialMargin));
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [pending, setPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setMessage("");
    setPending(true);

    const value = Number(margin);

    const result = await updateCommercialMargin(value);

    setSuccess(result.success);
    setMessage(result.message);
    setPending(false);
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <div>
        <label
          htmlFor="margin"
          className="mb-2 block text-sm font-semibold text-navy"
        >
          Marge commerciale globale (%)
        </label>

        <div className="relative max-w-xs">
          <input
            id="margin"
            type="number"
            min="0"
            max="100"
            step="0.01"
            value={margin}
            onChange={(e) => setMargin(e.target.value)}
            required
            className="w-full rounded-xl border border-blue-100 px-4 py-3 pr-12 text-sm font-semibold text-navy outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
          />

          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-bold text-ink">
            %
          </span>
        </div>

        <p className="mt-2 text-xs text-ink">
          Valeur comprise entre 0 et 100 %. Les produits disposant d&apos;une marge
          personnalisée conservent leur propre taux.
        </p>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Enregistrement..." : "Enregistrer la marge"}
      </button>

      {message && (
        <div
          role="alert"
          aria-live="polite"
          className={`rounded-xl px-4 py-3 text-sm font-medium ${
            success
              ? "bg-emerald-50 text-emerald-700"
              : "bg-amber-50 text-amber-700"
          }`}
        >
          {message}
        </div>
      )}
    </form>
  );
}
