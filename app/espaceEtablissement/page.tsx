import Link from "next/link";

export default function EspaceEtablissement() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[#F4F7FE] px-4 py-10 sm:px-6 lg:py-14">
      {/* Arrière-plan Scolia */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div
          className="absolute inset-0"
          style={{
            background: [
              "radial-gradient(60% 55% at 78% 6%, #FFFFFF 0%, transparent 62%)",
              "radial-gradient(45% 45% at 6% 72%, #CFE2FD 0%, transparent 66%)",
              "radial-gradient(50% 40% at 40% 38%, #DDE9FC 0%, transparent 72%)",
              "linear-gradient(180deg, #E8EEFD 0%, #E3EDFD 60%, #F4F7FE 100%)",
            ].join(", "),
          }}
        />

        <span className="absolute left-[38%] top-[8%] h-28 w-28 rounded-full bg-white/70 blur-2xl" />
        <span className="absolute left-[54%] top-[18%] h-16 w-16 rounded-full bg-white/80 blur-xl" />
        <span className="absolute -bottom-10 -left-16 h-56 w-[40%] rounded-full bg-[#9CC9FD]/60 blur-3xl" />
      </div>

      <div className="mx-auto max-w-5xl">
        {/* En-tête */}
        <header className="mb-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/70 px-3 py-1.5 text-xs font-bold text-[#0352E6] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
            Portail des établissements
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#07124F] sm:text-4xl">
            Espace établissement
          </h1>

          <p className="mt-3 text-sm leading-7 text-[#64769A] sm:text-base">
            Retrouvez votre établissement sur Scolia ou proposez son ajout au
            répertoire. Choisissez le parcours qui correspond à votre situation.
          </p>
        </header>

        {/* Choix du parcours */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Établissement existant */}
          <section className="group flex flex-col overflow-hidden rounded-3xl border border-white/90 bg-white/85 shadow-[0_12px_45px_rgba(39,83,150,0.09)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(39,83,150,0.14)]">
            <div className="h-1.5 bg-gradient-to-r from-[#0352E6] to-[#4B91F5]" />

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0352E6]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path d="M3 21h18M5 21V7l7-4 7 4v14" />
                  <path d="M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
                </svg>
              </div>

              <h2 className="mt-6 text-xl font-extrabold text-[#102D63]">
                Mon établissement existe déjà
              </h2>

              <p className="mt-3 flex-1 text-sm leading-7 text-[#64769A]">
                Votre établissement figure déjà dans le répertoire Scolia ?
                Recherchez-le et soumettez une demande pour en devenir le
                directeur vérifié.
              </p>

              <Link
                href="/espace-etablissement/rejoindre"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#0352E6] bg-white px-5 py-3.5 text-sm font-bold text-[#0352E6] transition hover:bg-[#F0F6FF]"
              >
                Rechercher mon établissement
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="m20 20-4-4" />
                </svg>
              </Link>
            </div>
          </section>

          {/* Nouvel établissement */}
          <section className="group flex flex-col overflow-hidden rounded-3xl border border-white/90 bg-white/85 shadow-[0_12px_45px_rgba(39,83,150,0.09)] backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(39,83,150,0.14)]">
            <div className="h-1.5 bg-gradient-to-r from-[#4B91F5] to-[#0352E6]" />

            <div className="flex flex-1 flex-col p-6 sm:p-8">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF2FF] text-[#0352E6]">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-7 w-7"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M5 12h14" />
                  <rect x="3" y="3" width="18" height="18" rx="4" />
                </svg>
              </div>

              <h2 className="mt-6 text-xl font-extrabold text-[#102D63]">
                Mon établissement n&apos;existe pas
              </h2>

              <p className="mt-3 flex-1 text-sm leading-7 text-[#64769A]">
                Vous ne trouvez pas votre établissement ? Soumettez ses
                informations à l&apos;administration Scolia pour demander son
                référencement.
              </p>

              <Link
                href="/espaceEtablissement/nouvelle-demande"
                className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD]"
              >
                Proposer un établissement
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
            </div>
          </section>
        </div>

        {/* Information complémentaire */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-blue-100 bg-white/65 p-5 backdrop-blur-sm">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="mt-0.5 h-5 w-5 shrink-0 text-[#0352E6]"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 16v-4M12 8h.01" />
          </svg>

          <p className="text-xs leading-6 text-[#64769A]">
            Une demande de référencement ou de rattachement doit être examinée
            par l&apos;administration Scolia avant que l&apos;accès à la gestion
            d&apos;un établissement soit accordé.
          </p>
        </div>
      </div>
    </main>
  );
}
