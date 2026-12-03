import { prisma } from "@/lib/prisma";
import MarginSettingsForm from "./MarginSettingsForm";

export default async function CommercialSettingsPage() {
  const settings = await prisma.commercialSettings.findUnique({
    where: { id: 1 },
  });

  const margeGlobale = settings ? Number(settings.defaultMarginRate) : 20;

  return (
    <main className="relative isolate mx-auto w-full max-w-5xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section>
        <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-brand shadow-sm">
          <span className="h-2 w-2 rounded-full bg-brand" />
          Administration / Gestion commerciale / Paramètres
        </p>

        <div className="mt-5">
          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Paramètres commerciaux
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
            Configurez les règles de calcul des prix de vente des produits
            proposés par Scolia.
          </p>
        </div>
      </section>

      {/* Marge commerciale */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="border-b border-blue-50 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-extrabold text-navy">
                Marge commerciale globale
              </h2>

              <p className="mt-1 text-sm leading-6 text-ink">
                Définissez la marge utilisée pour calculer les prix de vente des
                produits sans marge personnalisée.
              </p>
            </div>

            <span className="inline-flex items-center rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-bold text-brand">
              Paramètre général
            </span>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          <div className="rounded-2xl border border-blue-100 bg-[#F5F9FE] p-5">
            <p className="text-sm font-semibold text-ink">
              Marge actuellement configurée
            </p>

            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold tracking-tight text-brand">
                {margeGlobale}
              </span>
              <span className="text-xl font-bold text-brand">%</span>
            </div>

            <p className="mt-2 text-xs leading-5 text-ink">
              Cette valeur sert de référence pour les produits qui ne disposent
              pas d&apos;une marge spécifique.
            </p>
          </div>

          <div className="mt-6">
            <MarginSettingsForm initialMargin={margeGlobale} />
          </div>
        </div>
      </section>
    </main>
  );
}
