import { prisma } from "@/lib/prisma";
import PurchaseForm from "../PurchaseForm";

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
    <div className="mx-auto w-full max-w-5xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      <section>
        <p className="text-sm font-semibold text-brand">
          Administration / Gestion commerciale / Approvisionnements
        </p>

        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
          Nouvel approvisionnement
        </h1>

        <p className="mt-2 text-sm text-ink">
          Enregistrez un achat réellement effectué auprès d&apos;un fournisseur.
        </p>
      </section>

      <PurchaseForm products={products} />
    </div>
  );
}
