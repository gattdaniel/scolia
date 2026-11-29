import Link from "next/link";

export default function EnAttentePage() {
  return (
    <main className="mx-auto flex min-h-[80vh] max-w-3xl items-center justify-center px-4 py-12">
      <section className="w-full rounded-2xl border border-blue-100 bg-white p-6 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            className="h-10 w-10 text-amber-600"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 2" />
          </svg>
        </div>

        <span className="mt-6 inline-block rounded-full bg-amber-50 px-4 py-1.5 text-xs font-bold text-amber-700">
          DEMANDE EN COURS
        </span>

        <h1 className="mt-5 text-2xl font-extrabold text-navy">
          Votre demande est en attente de vérification
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-ink">
          Votre demande de rattachement a été transmise à l&apos;administration
          Scolia. Elle doit être examinée avant que vous puissiez accéder aux
          fonctionnalités de gestion de l&apos;établissement.
        </p>

        <div className="mt-8 rounded-xl bg-panel p-5 text-left">
          <h2 className="font-bold text-navy">
            Que se passe-t-il maintenant ?
          </h2>

          <ul className="mt-4 space-y-3 text-sm text-ink">
            <li className="flex gap-3">
              <span className="font-bold text-brand">1.</span>
              Votre demande est enregistrée.
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-brand">2.</span>
              L&apos;administration vérifie votre identité et votre autorisation à
              gérer cet établissement.
            </li>
            <li className="flex gap-3">
              <span className="font-bold text-brand">3.</span>
              Une décision sera prise après examen des justificatifs.
            </li>
          </ul>
        </div>

        <p className="mt-6 text-xs leading-5 text-slate-500">
          Tant que votre demande n&apos;est pas validée, les droits de directeur ne
          sont pas accordés.
        </p>

        <Link
          href="/espace-etablissement/rejoindre"
          className="mt-7 inline-block rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-dark"
        >
          Retour aux établissements
        </Link>
      </section>
    </main>
  );
}
