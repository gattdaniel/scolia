import { prisma } from "@/lib/prisma";
import PurchaseForm from "../PurchaseForm";
import Link from "next/link";

export default async function NewPurchasePage() {
  const produitsEnBase = await prisma.product.findMany({
    where: {
      isActive: true,
      category: {
        isActive: true,
      },
    },
    select: {
      id: true,
      name: true,
      category: {
        select: {
          name: true,
        },
      },
      attributes: {
        select: {
          id: true,
          attributeName: true,
          valueLabel: true,
          valueNumber: true,
        },
        orderBy: {
          attributeName: "asc",
        },
      },
    },
    orderBy: [
      {
        category: {
          name: "asc",
        },
      },
      {
        name: "asc",
      },
    ],
  });

  // Préparation des données pour le composant client.
  // Les valeurs Decimal de Prisma sont converties en nombres simples.
  const products = produitsEnBase.map((product) => ({
    id: product.id,
    name: product.name,
    category: product.category.name,
    attributes: product.attributes.map((attribute) => ({
      id: attribute.id,
      attributeName: attribute.attributeName,
      valueLabel: attribute.valueLabel,
      valueNumber:
        attribute.valueNumber === null ? null : Number(attribute.valueNumber),
    })),
  }));

  return (
    <div className="relative isolate mx-auto w-full max-w-5xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 pb-12 sm:px-6 lg:px-8">
      {/* En-tête */}
      <section>
        <Link
          href="/admin/approvisionnements"
          className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm font-bold text-brand shadow-sm transition hover:border-brand hover:bg-blue-50"
        >
          <span aria-hidden="true">←</span>
          Retour aux approvisionnements
        </Link>

        <div className="mt-6">
          <p className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-3 py-1.5 text-xs font-bold text-brand shadow-sm">
            <span className="h-2 w-2 rounded-full bg-brand" />
            Administration / Gestion commerciale / Approvisionnements
          </p>

          <div className="mt-4">
            <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              Nouvel approvisionnement
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
              Enregistrez un achat réellement effectué auprès d&apos;un
              fournisseur.
            </p>
          </div>
        </div>
      </section>

      <PurchaseForm products={products} />
    </div>
  );
}
