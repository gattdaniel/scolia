import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import AttributeFormModal from "./AttributeFormModal";
import EditAttributeModal from "./EditAttributeModal";
import ToggleAttributeStatus from "./ToggleAttributeStatus";

const niveaux: Record<string, string> = {
  MATERNAL: "Maternelle",
  PRIMARY: "Primaire",
  SECONDARY: "Secondaire",
};

const types: Record<string, string> = {
  SELECT: "Liste de choix",
  NUMBER: "Nombre",
  TEXT: "Texte",
};

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function CategoryAttributesPage({ params }: PageProps) {
  const { id } = await params;

  const category = await prisma.supplyCategory.findUnique({
    where: { id },
    include: {
      levels: true,
      attributes: {
        orderBy: { name: "asc" },
        include: {
          levels: true,
          values: {
            orderBy: { value: "asc" },
          },
        },
      },
    },
  });

  if (!category) {
    notFound();
  }

  const attributesActifs = category.attributes.filter(
    (attribute) => attribute.isActive,
  ).length;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 pb-12 sm:px-6 lg:px-8">
      {/* Navigation */}
      <div>
        <Link
          href="/admin/referentiel/categories"
          className="text-sm font-semibold text-brand hover:underline"
        >
          ← Retour aux catégories
        </Link>
      </div>

      {/* En-tête */}
      <section>
        <p className="text-sm font-semibold text-brand">
          Administration / Référentiel / Caractéristiques
        </p>

        <div className="mt-2 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              {category.name}
            </h1>

            <p className="mt-2 text-sm text-ink">
              Gérez les caractéristiques associées à cette catégorie.
            </p>
          </div>
          <AttributeFormModal
            categoryId={category.id}
            categoryLevels={category.levels.map((level) => level.level)}
          />
          <span
            className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
              category.isActive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {category.isActive ? "Catégorie active" : "Catégorie désactivée"}
          </span>
        </div>
      </section>

      {/* Informations générales */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100/80 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-ink">
            Caractéristiques enregistrées
          </p>

          <p className="mt-2 text-3xl font-extrabold text-navy">
            {category.attributes.length}
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100/80 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-ink">
            Caractéristiques actives
          </p>

          <p className="mt-2 text-3xl font-extrabold text-emerald-600">
            {attributesActifs}
          </p>
        </div>
      </section>

      {/* Niveaux concernés */}
      <section className="rounded-2xl border border-blue-100/80 bg-white p-5 shadow-sm">
        <h2 className="font-bold text-navy">Niveaux scolaires concernés</h2>

        <div className="mt-3 flex flex-wrap gap-2">
          {category.levels.map((level) => (
            <span
              key={level.id}
              className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-brand"
            >
              {niveaux[level.level] ?? level.level}
            </span>
          ))}
        </div>
      </section>

      {/* Liste des caractéristiques */}
      <section className="overflow-hidden rounded-2xl border border-blue-100/80 bg-white shadow-sm">
        <div className="border-b border-blue-100 px-5 py-5 sm:px-6">
          <h2 className="font-extrabold text-navy">
            Caractéristiques de la catégorie
          </h2>

          <p className="mt-1 text-sm text-ink">
            Consultez les paramètres et les valeurs de chaque caractéristique.
          </p>
        </div>

        {category.attributes.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <h3 className="font-bold text-navy">Aucune caractéristique</h3>

            <p className="mt-2 text-sm text-ink">
              Cette catégorie ne possède pas encore de caractéristique.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-blue-50">
            {category.attributes.map((attribute) => (
              <article key={attribute.id} className="p-5 sm:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h3 className="font-bold text-navy">{attribute.name}</h3>

                    <p className="mt-1 text-xs text-ink">
                      Identifiant : {attribute.slug}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                        attribute.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {attribute.isActive ? "Active" : "Désactivée"}
                    </span>

                    <EditAttributeModal
                      attribute={attribute}
                      categoryLevels={category.levels.map(
                        (level) => level.level,
                      )}
                    />

                    <ToggleAttributeStatus
                      id={attribute.id}
                      isActive={attribute.isActive}
                    />
                  </div>
                </div>

                {/* Paramètres */}
                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs font-medium text-ink">
                      Type de donnée
                    </p>
                    <p className="mt-1 text-sm font-semibold text-navy">
                      {types[attribute.type] ?? attribute.type}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink">
                      Caractéristique obligatoire
                    </p>
                    <p className="mt-1 text-sm font-semibold text-navy">
                      {attribute.isRequired ? "Oui" : "Non"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink">
                      Valeur personnalisée
                    </p>
                    <p className="mt-1 text-sm font-semibold text-navy">
                      {attribute.allowCustomValue
                        ? "Autorisée"
                        : "Non autorisée"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink">
                      Niveaux concernés
                    </p>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {attribute.levels.length > 0 ? (
                        attribute.levels.map((level) => (
                          <span
                            key={level.id}
                            className="text-sm font-semibold text-navy"
                          >
                            {niveaux[level.level] ?? level.level}
                          </span>
                        ))
                      ) : (
                        <span className="text-sm text-ink">
                          Aucun niveau défini
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Valeurs possibles */}
                {attribute.type === "SELECT" && (
                  <div className="mt-5 border-t border-blue-50 pt-4">
                    <p className="text-xs font-bold uppercase tracking-wide text-ink">
                      Valeurs possibles
                    </p>

                    {attribute.values.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {attribute.values.map((value) => (
                          <span
                            key={value.id}
                            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                              value.isActive
                                ? "bg-blue-50 text-brand"
                                : "bg-slate-100 text-slate-500 line-through"
                            }`}
                          >
                            {value.value}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-ink">
                        Aucune valeur prédéfinie.
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
