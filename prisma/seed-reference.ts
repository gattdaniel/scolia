import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

const adapter = new PrismaPg({
  connectionString: process.env.DATABASE_URL!,
});

const prisma = new PrismaClient({ adapter });

const ALL_LEVELS = ["MATERNAL", "PRIMARY", "SECONDARY"] as const;
const PRIMARY_SECONDARY = ["PRIMARY", "SECONDARY"] as const;
const MATERNAL_PRIMARY = ["MATERNAL", "PRIMARY"] as const;

const categories = [
  {
    name: "Cahiers et carnets",
    slug: "cahiers-carnets",
    levels: ALL_LEVELS,
    attributes: [
      {
        name: "Type de cahier",
        slug: "type-cahier",
        type: "SELECT",
        isRequired: true,
        allowCustomValue: true,
        levels: ALL_LEVELS,
        values: [
          { value: "Petit cahier", slug: "petit-cahier" },
          { value: "Cahier TP", slug: "cahier-tp" },
        ],
      },
      {
        name: "Nombre de pages",
        slug: "nombre-pages",
        type: "NUMBER",
        isRequired: true,
        allowCustomValue: false,
        levels: ALL_LEVELS,
        values: [],
      },
    ],
  },
  {
    name: "Stylos",
    slug: "stylos",
    levels: PRIMARY_SECONDARY,
    attributes: [
      {
        name: "Couleur",
        slug: "couleur",
        type: "SELECT",
        isRequired: true,
        allowCustomValue: true,
        levels: PRIMARY_SECONDARY,
        values: [
          { value: "Bleu", slug: "bleu" },
          { value: "Rouge", slug: "rouge" },
          { value: "Noir", slug: "noir" },
          { value: "Vert", slug: "vert" },
        ],
      },
    ],
  },
  {
    name: "Crayons",
    slug: "crayons",
    levels: ALL_LEVELS,
    attributes: [],
  },
  {
    name: "Matériel de géométrie",
    slug: "materiel-geometrie",
    levels: PRIMARY_SECONDARY,
    attributes: [],
  },
  {
    name: "Matériel de dessin et coloriage",
    slug: "materiel-dessin-coloriage",
    levels: ALL_LEVELS,
    attributes: [],
  },
  {
    name: "Ardoises et accessoires",
    slug: "ardoises-accessoires",
    levels: MATERNAL_PRIMARY,
    attributes: [],
  },
  {
    name: "Autres fournitures scolaires",
    slug: "autres-fournitures",
    levels: ALL_LEVELS,
    attributes: [],
  },
] as const;

async function main() {
  console.log("Initialisation du référentiel Scolia...");

  for (const categoryData of categories) {
    const category = await prisma.supplyCategory.upsert({
      where: { slug: categoryData.slug },
      update: {},
      create: {
        name: categoryData.name,
        slug: categoryData.slug,
      },
    });

    // Niveaux scolaires de la catégorie
    for (const level of categoryData.levels) {
      await prisma.supplyCategoryLevel.upsert({
        where: {
          categoryId_level: {
            categoryId: category.id,
            level,
          },
        },
        update: {},
        create: {
          categoryId: category.id,
          level,
        },
      });
    }

    // Caractéristiques de la catégorie
    for (const attributeData of categoryData.attributes) {
      const attribute = await prisma.supplyAttribute.upsert({
        where: {
          categoryId_slug: {
            categoryId: category.id,
            slug: attributeData.slug,
          },
        },
        update: {},
        create: {
          categoryId: category.id,
          name: attributeData.name,
          slug: attributeData.slug,
          type: attributeData.type,
          isRequired: attributeData.isRequired,
          allowCustomValue: attributeData.allowCustomValue,
        },
      });

      // Niveaux scolaires de la caractéristique
      for (const level of attributeData.levels) {
        await prisma.supplyAttributeLevel.upsert({
          where: {
            attributeId_level: {
              attributeId: attribute.id,
              level,
            },
          },
          update: {},
          create: {
            attributeId: attribute.id,
            level,
          },
        });
      }

      // Valeurs prédéfinies
      for (const valueData of attributeData.values) {
        await prisma.supplyAttributeValue.upsert({
          where: {
            attributeId_slug: {
              attributeId: attribute.id,
              slug: valueData.slug,
            },
          },
          update: {},
          create: {
            attributeId: attribute.id,
            value: valueData.value,
            slug: valueData.slug,
          },
        });
      }
    }

    console.log(`Catégorie initialisée : ${category.name}`);
  }

  console.log("Référentiel Scolia initialisé avec succès.");
}

main()
  .catch((error) => {
    console.error("Erreur lors de l'initialisation :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
