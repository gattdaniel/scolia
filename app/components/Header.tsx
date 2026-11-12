import Link from "next/link";
import NavLinks from "./NavLinks";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-blue-100/70 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <svg
            viewBox="0 0 40 40"
            fill="none"
            className="h-9 w-9"
            aria-hidden="true"
          >
            <path d="M4 12.5L20 4L36 12.5L20 21L4 12.5Z" fill="#0352E6" />
            <path
              d="M8 17V27C15 31.5 25 31.5 32 27V17L20 23.5L8 17Z"
              fill="#07124F"
            />
            <path
              d="M36 13V25"
              stroke="#FFB629"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <circle cx="36" cy="27.5" r="2" fill="#FFB629" />
          </svg>
          <span className="text-2xl font-extrabold tracking-tight text-navy">
            Scolia
          </span>
        </Link>

        <NavLinks />

        <div className="flex items-center gap-3">
          <Link
            href="/recherche"
            aria-label="Rechercher"
            className="flex h-10 w-10 items-center justify-center rounded-full text-navy hover:bg-blue-50"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="h-5 w-5"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </Link>
          <Link
            href="/connexion"
            className="hidden rounded-full border border-blue-100 bg-white px-5 py-2.5 text-sm font-semibold text-brand shadow-sm hover:bg-blue-50 sm:block"
          >
            Se connecter
          </Link>
          <Link
            href="/connexion"
            className="rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Créer un compte
          </Link>
        </div>
      </div>
    </header>
  );
}
