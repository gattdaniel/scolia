import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FC] px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10 text-blue-700"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={1.7}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M12 3a9 9 0 100 18 9 9 0 000-18z"
            />
          </svg>
        </div>

        <p className="mt-6 text-sm font-semibold uppercase tracking-wider text-blue-700">
          Erreur 404
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Page introuvable
        </h1>

        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-slate-600">
          La page ou la liste que vous recherchez n&apos;existe pas, a été
          déplacée ou n&apos;est pas accessible pour le moment.
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/recherche"
            className="rounded-xl bg-blue-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-800"
          >
            Rechercher une liste
          </Link>

          <Link
            href="/"
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Retour à l&apos;accueil
          </Link>
        </div>

        <div className="mt-8 border-t border-slate-100 pt-5">
          <Link
            href="/"
            className="inline-flex items-center gap-2"
            aria-label="Scolia - Accueil"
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

            <span className="text-xl font-bold tracking-tight text-[#07124F]">
              Scolia<span className="text-[#0352E6]">.</span>
            </span>
          </Link>
          <p className="mt-1 text-xs text-slate-500">
            Retrouvez facilement les listes de fournitures scolaires.
          </p>
        </div>
      </div>
    </main>
  );
}
