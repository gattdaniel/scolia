import Link from "next/link";

export default function EnAttentePage() {
  return (
    <main className="relative isolate flex min-h-[80vh] items-center justify-center overflow-hidden bg-[#F4F7FE] px-4 py-10 sm:px-6">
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

      <section className="w-full max-w-3xl overflow-hidden rounded-3xl border border-white/90 bg-white/85 text-center shadow-[0_12px_45px_rgba(39,83,150,0.09)] backdrop-blur-xl">
        {/* Bandeau supérieur */}
        <div className="h-2 bg-gradient-to-r from-[#0352E6] via-[#4B91F5] to-[#0352E6]" />

        <div className="p-6 sm:p-10">
          {/* Icône */}
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-amber-100 bg-amber-50 text-amber-600 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-10 w-10"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>

          {/* Statut */}
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-4 py-2 text-xs font-bold tracking-wide text-amber-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
            DEMANDE EN COURS
          </span>

          {/* Message principal */}
          <h1 className="mx-auto mt-5 max-w-xl text-2xl font-extrabold leading-tight text-[#07124F] sm:text-3xl">
            Votre demande est en attente de vérification
          </h1>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[#64769A]">
            Votre demande de rattachement a été transmise à
            l&apos;administration Scolia. Elle doit être examinée avant que vous
            puissiez accéder aux fonctionnalités de gestion de
            l&apos;établissement.
          </p>

          {/* Étapes */}
          <div className="mt-9 rounded-2xl border border-blue-100 bg-[#F4F8FF] p-5 text-left sm:p-6">
            <h2 className="font-extrabold text-[#102D63]">
              Que se passe-t-il maintenant ?
            </h2>

            <ol className="mt-5 space-y-5">
              <li className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E2EEFE] text-sm font-extrabold text-[#0352E6]">
                  1
                </span>
                <div className="pt-1">
                  <p className="text-sm font-bold text-[#193B79]">
                    Demande enregistrée
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#64769A]">
                    Votre demande a bien été transmise à Scolia.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E2EEFE] text-sm font-extrabold text-[#0352E6]">
                  2
                </span>
                <div className="pt-1">
                  <p className="text-sm font-bold text-[#193B79]">
                    Vérification administrative
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#64769A]">
                    L&apos;administration vérifie votre identité et votre
                    autorisation à gérer cet établissement.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E2EEFE] text-sm font-extrabold text-[#0352E6]">
                  3
                </span>
                <div className="pt-1">
                  <p className="text-sm font-bold text-[#193B79]">
                    Décision après examen
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-[#64769A]">
                    Une décision sera prise après examen des justificatifs.
                  </p>
                </div>
              </li>
            </ol>
          </div>

          {/* Information importante */}
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-100 bg-white p-4 text-left">
            <svg
              className="mt-0.5 h-5 w-5 shrink-0 text-[#0352E6]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <p className="text-xs leading-6 text-[#64769A]">
              Tant que votre demande n&apos;est pas validée, les droits de
              directeur ne sont pas accordés.
            </p>
          </div>

          {/* Retour */}
          <Link
            href="/espace-etablissement/rejoindre"
            className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-6 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] active:scale-[0.99] sm:w-auto"
          >
            Retour aux établissements
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
