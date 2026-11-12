
"use client";

export default function DownloadButton() {
  function telecharger() {
    window.print();
  }

  return (
    <button
      type="button"
      onClick={telecharger}
      className="inline-flex items-center gap-2 rounded-lg bg-[#0755E8] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#0648C5]"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-4 w-4"
        aria-hidden="true"
      >
        <path d="M12 3v12m0 0 4-4m-4 4-4-4" />
        <path d="M5 17v3h14v-3" />
      </svg>

      Télécharger la liste (PDF)
    </button>
  );
}
