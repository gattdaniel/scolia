import { prisma } from "@/lib/prisma";
import MarginSettingsForm from "./MarginSettingsForm";

export default async function CommercialSettingsPage() {
  const settings = await prisma.commercialSettings.findUnique({
    where: { id: 1 },
  });

  const margeGlobale = settings ? Number(settings.defaultMarginRate) : 20;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      <section>
        <p className="text-sm font-semibold text-brand">
          Administration / Gestion commerciale
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Paramètres commerciaux
        </h1>

        <p className="mt-2 text-sm text-ink">
          Configurez les règles de calcul des prix de vente des produits
          proposés par Scolia.
        </p>
      </section>

      <section className="rounded-2xl border border-blue-100/80 bg-white p-6 shadow-[0_5px_18px_rgba(16,45,99,0.05)]">
        <h2 className="font-extrabold text-navy">Marge commerciale globale</h2>

        <p className="mt-2 text-sm text-ink">
          Cette marge est utilisée pour calculer le prix de vente des produits
          qui ne possèdent pas de marge personnalisée.
        </p>

        <div className="mt-6">
          <p className="text-sm font-medium text-ink">
            Marge actuellement configurée
          </p>

          <p className="mt-2 text-3xl font-extrabold text-brand">
            {margeGlobale} %
          </p>
        </div>

        <MarginSettingsForm initialMargin={margeGlobale} />
      </section>
    </div>
  );
}
