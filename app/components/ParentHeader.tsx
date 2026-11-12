import Link from "next/link";

export default function DetailHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-blue-100/70 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-3">
        {/* Logo */}
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <svg
            viewBox="0 0 40 40"
            fill="none"
            className="h-9 w-9"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <path d="M4 12.5L20 4L36 12.5L20 21L4 12.5Z" fill="#1764E8" />
            <path
              d="M8 17V27C15 31.5 25 31.5 32 27V17L20 23.5L8 17Z"
              fill="#102D63"
            />
            <path
              d="M36 13V25"
              stroke="#FFB629"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="36" cy="27.5" r="2" fill="#FFB629" />
          </svg>

          <span className="text-2xl font-extrabold tracking-tight text-[#102D63]">
            Scolia
          </span>
        </Link>

        {/* Barre de recherche */}
        <Link
          href="/ecoles"
          className="flex w-full max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500 transition-colors hover:border-blue-300 hover:bg-blue-50"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="h-5 w-5 shrink-0"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>

          <span>Rechercher une école ou une liste...</span>
        </Link>

        {/* Profil */}
        <Link
          href="/connexion"
          aria-label="Accéder à mon compte"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-[#102D63] transition-colors hover:bg-blue-100"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <circle cx="12" cy="8" r="4" />
            <path d="M5 21v-1a7 7 0 0 1 14 0v1" />
          </svg>
        </Link>
      </div>
    </header>
  );
}
