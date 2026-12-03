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
    <div className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 py-8 sm:px-6 lg:px-8">
      {/* Navigation */}
      <div className="flex flex-wrap items-center gap-2">
        <Link
          href="/admin"
          className="text-sm font-medium text-ink transition hover:text-brand"
        >
          Administration
        </Link>
        <span className="text-blue-300">/</span>
        <Link
          href="/admin/referentiel/categories"
          className="text-sm font-medium text-ink transition hover:text-brand"
        >
          Référentiel
        </Link>
        <span className="text-blue-300">/</span>
        <span className="rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-bold text-brand shadow-sm">
          Caractéristiques
        </span>
      </div>

      {/* En-tête */}
      <section className="space-y-5">
        <Link
          href="/admin/referentiel/categories"
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand transition hover:text-brand-dark"
        >
          <span aria-hidden="true">←</span>
          Retour aux catégories
        </Link>

        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-blue-100 bg-white/80 px-3 py-1 text-xs font-bold text-brand">
                Référentiel des fournitures
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-bold ${
                  category.isActive
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-600"
                }`}
              >
                {category.isActive
                  ? "Catégorie active"
                  : "Catégorie désactivée"}
              </span>
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
              {category.name}
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-ink">
              Gérez les caractéristiques associées à cette catégorie, leurs
              paramètres et les valeurs proposées aux établissements.
            </p>
          </div>

          <div className="shrink-0">
            <AttributeFormModal
              categoryId={category.id}
              categoryLevels={category.levels.map((level) => level.level)}
            />
          </div>
        </div>
      </section>

      {/* Indicateurs */}
      <section className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink">
              Caractéristiques enregistrées
            </p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-lg text-brand">
              ≡
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-navy">
            {category.attributes.length}
          </p>
          <p className="mt-1 text-xs text-ink">
            Total des caractéristiques de cette catégorie
          </p>
        </div>

        <div className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-ink">
              Caractéristiques actives
            </p>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-lg text-emerald-600">
              ✓
            </span>
          </div>
          <p className="mt-3 text-3xl font-extrabold tabular-nums text-emerald-600">
            {attributesActifs}
          </p>
          <p className="mt-1 text-xs text-ink">
            Caractéristiques actuellement disponibles
          </p>
        </div>
      </section>

      {/* Niveaux concernés */}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm sm:p-6">
        <div>
          <h2 className="font-extrabold text-navy">
            Niveaux scolaires concernés
          </h2>
          <p className="mt-1 text-sm text-ink">
            Cette catégorie est disponible pour les niveaux suivants.
          </p>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {category.levels.map((level) => (
            <span
              key={level.id}
              className="rounded-full border border-blue-100 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-brand"
            >
              {niveaux[level.level] ?? level.level}
            </span>
          ))}
        </div>
      </section>

      {/* Liste des caractéristiques */}
      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
        <div className="flex flex-col gap-2 border-b border-blue-50 px-5 py-5 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-extrabold text-navy">
              Caractéristiques de la catégorie
            </h2>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-brand">
              {category.attributes.length} élément
              {category.attributes.length > 1 ? "s" : ""}
            </span>
          </div>

          <p className="text-sm text-ink">
            Consultez les paramètres et les valeurs de chaque caractéristique.
          </p>
        </div>

        {category.attributes.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl text-brand">
              ≡
            </div>
            <h3 className="mt-4 font-bold text-navy">Aucune caractéristique</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink">
              Cette catégorie ne possède pas encore de caractéristique.
              Ajoutez-en une pour définir les informations complémentaires des
              fournitures.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-blue-50">
            {category.attributes.map((attribute) => (
              <article key={attribute.id} className="p-5 sm:p-6">
                {/* En-tête caractéristique */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-navy">{attribute.name}</h3>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          attribute.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {attribute.isActive ? "Active" : "Désactivée"}
                      </span>
                    </div>

                    <p className="mt-1 text-xs text-ink">
                      Identifiant : {attribute.slug}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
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
                <div className="mt-5 grid gap-4 rounded-xl border border-blue-50 bg-[#F8FAFF] p-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <p className="text-xs font-medium text-ink">
                      Type de donnée
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-navy">
                      {types[attribute.type] ?? attribute.type}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink">
                      Caractéristique obligatoire
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-navy">
                      {attribute.isRequired ? "Oui" : "Non"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink">
                      Valeur personnalisée
                    </p>
                    <p className="mt-1.5 text-sm font-semibold text-navy">
                      {attribute.allowCustomValue
                        ? "Autorisée"
                        : "Non autorisée"}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs font-medium text-ink">
                      Niveaux concernés
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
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
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-xs font-bold uppercase tracking-wide text-ink">
                        Valeurs possibles
                      </p>
                      <span className="text-xs text-ink">
                        {attribute.values.length} valeur
                        {attribute.values.length > 1 ? "s" : ""}
                      </span>
                    </div>

                    {attribute.values.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {attribute.values.map((value) => (
                          <span
                            key={value.id}
                            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                              value.isActive
                                ? "border-blue-100 bg-blue-50 text-brand"
                                : "border-slate-200 bg-slate-100 text-slate-500 line-through"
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
