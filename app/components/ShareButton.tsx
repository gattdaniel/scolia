"use client";

import { useState } from "react";

export default function ShareButton({ title }: { title: string }) {
  const [copie, setCopie] = useState(false);

  async function partager() {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      setCopie(true);
      setTimeout(() => setCopie(false), 2000);
    } catch {
      // Le partage peut être annulé par l'utilisateur.
    }
  }

  return (
    <button
      type="button"
      onClick={partager}
      className="inline-flex items-center gap-2 rounded-lg border border-[#D8E5FA] bg-white px-4 py-2.5 text-xs font-bold text-[#0755E8] transition hover:bg-[#F0F5FF]"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.7 10.7 6.6-4.4m-6.6 9 6.6 4.4" />
      </svg>

      {copie ? "Lien copié !" : "Partager"}
    </button>
  );
}
