
import { createSchoolRequest } from "./actions";
import NotificationToast from "./NotificationToast";

export default async function NouvelleDemandePage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="min-h-screen bg-[#F4F7FC] px-6 py-12">
      <NotificationToast
        success={params.success}
        error={params.error}
      />

      <div className="mx-auto max-w-2xl">
        <h1 className="text-3xl font-bold text-[#102D63]">
          Proposer un établissement
        </h1>

        <p className="mt-3 text-slate-600">
          Renseignez les informations de votre établissement. Votre demande sera
          examinée par l'administration Scolia.
        </p>

        <form
          action={createSchoolRequest}
          className="mt-8 space-y-6 rounded-xl border bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-2 block font-medium">
              Nom de l'établissement *
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="Ex : Lycée bilingue de Douala"
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Ville *</label>
            <input
              type="text"
              name="city"
              required
              placeholder="Ex : Douala"
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Type d'établissement
            </label>
            <select
              name="type"
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            >
              <option value="">Sélectionner</option>
              <option value="PUBLIC">Public</option>
              <option value="PRIVATE">Privé</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">
              Langue d'enseignement
            </label>
            <select
              name="language"
              className="w-full rounded-lg border p-3 outline-none focus:border-[#1764E8]"
            >
              <option value="">Sélectionner</option>
              <option value="FR">Français</option>
              <option value="EN">Anglais</option>
              <option value="BILINGUAL">Bilingue</option>
            </select>
          </div>

          <button
            type="submit"
            className="w-full rounded-lg bg-[#1764E8] px-5 py-3 font-semibold text-white"
          >
            Soumettre ma demande
          </button>
        </form>
      </div>
    </main>
  );
}
