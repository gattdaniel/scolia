import Link from "next/link";

const navLinkClass =
  "rounded-xl px-4 py-2.5 text-sm font-semibold text-[#52658E] transition hover:bg-blue-50 hover:text-[#0352E6]";

export default function EtablissementHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-blue-100/70 bg-white/95 shadow-sm backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/espaceEtablissement"
          className="flex shrink-0 items-center gap-2"
        >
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

          <span className="text-2xl font-extrabold tracking-tight text-[#07124F]">
            Scolia
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          <Link href="/espaceEtablissement" className={navLinkClass}>
            Accueil
          </Link>

          <Link
            href="/espaceEtablissement/nouvelle-demande"
            className={navLinkClass}
          >
            Nouvelle demande
          </Link>

          <Link
            href="/espaceEtablissement/mes-demandes"
            className={navLinkClass}
          >
            Mes demandes
          </Link>
        </nav>

        <Link
          href="/"
          className="shrink-0 rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-xs font-bold text-[#0352E6] transition hover:bg-blue-50 sm:px-4 sm:text-sm"
        >
          Retour au site
        </Link>
      </div>

      <nav className="flex gap-2 overflow-x-auto border-t border-blue-50 px-4 py-2 md:hidden">
        <Link href="/espaceEtablissement" className={navLinkClass}>
          Accueil
        </Link>

        <Link
          href="/espaceEtablissement/nouvelle-demande"
          className={navLinkClass}
        >
          Nouvelle demande
        </Link>

        <Link href="/espaceEtablissement/mes-demandes" className={navLinkClass}>
          Mes demandes
        </Link>
      </nav>
    </header>
  );
}
