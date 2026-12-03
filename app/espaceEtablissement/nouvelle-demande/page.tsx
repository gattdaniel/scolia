import { createSchoolRequest } from "./actions";
import NotificationToast from "./NotificationToast";

const inputClassName =
  "w-full rounded-xl border border-blue-100 bg-[#F8FAFF] px-4 py-3 text-sm text-[#193B79] outline-none transition placeholder:text-[#9AA9C2] focus:border-[#0352E6] focus:ring-4 focus:ring-blue-100";

const labelClassName = "mb-2 block text-sm font-bold text-[#193B79]";

export default async function NouvelleDemandePage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const params = await searchParams;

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

      <NotificationToast success={params.success} error={params.error} />

      <div className="mx-auto max-w-2xl">
        {/* En-tête */}
        <header className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/70 px-3 py-1.5 text-xs font-bold text-[#0352E6] shadow-sm">
            <span className="h-2 w-2 rounded-full bg-[#0352E6]" />
            Référencement des établissements
          </div>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#07124F] sm:text-4xl">
            Proposer un établissement
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-7 text-[#64769A]">
            Vous ne trouvez pas votre établissement sur Scolia ? Renseignez ses
            informations pour le proposer à notre administration.
          </p>
        </header>

        {/* Formulaire */}
        <form
          action={createSchoolRequest}
          className="overflow-hidden rounded-3xl border border-white/90 bg-white/85 shadow-[0_12px_45px_rgba(39,83,150,0.09)] backdrop-blur-xl"
        >
          <div className="h-1.5 bg-gradient-to-r from-[#0352E6] via-[#4B91F5] to-[#0352E6]" />

          <div className="space-y-6 p-6 sm:p-8">
            <div>
              <h2 className="text-lg font-extrabold text-[#102D63]">
                Informations de l&apos;établissement
              </h2>

              <p className="mt-1 text-sm text-[#8290AA]">
                Les champs marqués d&apos;un astérisque (*) sont obligatoires.
              </p>
            </div>

            <div>
              <label htmlFor="school-name" className={labelClassName}>
                Nom de l&apos;établissement *
              </label>

              <input
                id="school-name"
                type="text"
                name="name"
                required
                maxLength={150}
                placeholder="Ex. : Lycée bilingue de Douala"
                className={inputClassName}
              />
            </div>

            <div>
              <label htmlFor="school-city" className={labelClassName}>
                Ville *
              </label>

              <input
                id="school-city"
                type="text"
                name="city"
                required
                maxLength={100}
                placeholder="Ex. : Douala"
                className={inputClassName}
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label htmlFor="school-type" className={labelClassName}>
                  Type d&apos;établissement
                </label>

                <select
                  id="school-type"
                  name="type"
                  defaultValue=""
                  className={inputClassName}
                >
                  <option value="">Sélectionner</option>
                  <option value="PUBLIC">Public</option>
                  <option value="PRIVATE">Privé</option>
                </select>
              </div>

              <div>
                <label htmlFor="school-language" className={labelClassName}>
                  Langue d&apos;enseignement
                </label>

                <select
                  id="school-language"
                  name="language"
                  defaultValue=""
                  className={inputClassName}
                >
                  <option value="">Sélectionner</option>
                  <option value="FR">Français</option>
                  <option value="EN">Anglais</option>
                  <option value="BILINGUAL">Bilingue</option>
                </select>
              </div>
            </div>

            {/* Information sur la vérification */}
            <div className="flex items-start gap-3 rounded-2xl border border-blue-100 bg-[#F4F8FF] p-4">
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
                Votre proposition sera examinée par l&apos;administration Scolia
                avant son ajout au répertoire des établissements.
              </p>
            </div>

            <div className="border-t border-blue-50 pt-5">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0352E6] px-5 py-3.5 text-sm font-bold text-white shadow-md shadow-blue-900/10 transition hover:bg-[#0242BD] active:scale-[0.99]"
              >
                Soumettre ma demande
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
              </button>
            </div>
          </div>
        </form>
      </div>
    </main>
  );
}
