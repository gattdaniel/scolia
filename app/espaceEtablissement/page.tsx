import Link from "next/link";

export default function EspaceEtablissement() {
  return (
    <main className="min-h-screen bg-[#F4F7FC] px-6 py-12">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-[#102D63]">
          Espace établissement
        </h1>

        <p className="mt-3 text-slate-600">
          Retrouvez votre établissement sur Scolia ou proposez son ajout au
          catalogue.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-[#102D63]">
              Mon établissement existe déjà
            </h2>

            <p className="mt-3 text-slate-600">
              Recherchez votre établissement et demandez à en devenir le
              directeur vérifié.
            </p>

            <Link
              href="/espace-etablissement/rejoindre"
              className="mt-6 inline-block rounded-lg bg-[#1764E8] px-5 py-3 font-medium text-white"
            >
              Rechercher mon établissement
            </Link>
          </section>

          <section className="rounded-xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold text-[#102D63]">
              Mon établissement n'existe pas
            </h2>

            <p className="mt-3 text-slate-600">
              Soumettez une demande de création pour examen par l'administration
              Scolia.
            </p>

            <Link
              href="/espaceEtablissement/nouvelle-demande"
              className="mt-6 inline-block rounded-lg bg-[#1764E8] px-5 py-3 font-medium text-white"
            >
              Proposer un établissement
            </Link>
          </section>
        </div>
      </div>
    </main>
  );
}
