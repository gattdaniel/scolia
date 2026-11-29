import { prisma } from "../lib/prisma";
import type { School } from "../generated/prisma/client";

async function main() {
  // Recherche d'un parent : listes publiées, écoles actives, ville et nom.
  const results = await prisma.supplyList.findMany({
    where: {
      status: "PUBLISHED",
      schoolYear: "2026-2027",
      school: {
        isActive: true,
        city: "Mbanga",
        name: {
          contains: "joseph",
          mode: "insensitive",
        },
      },
    },
    include: {
      school: true,
      schoolClass: true,
    },
  });

  console.log("Résultats de recherche :", results.length, "(attendu : 1)");

  // Le brouillon et l'école désactivée ne doivent pas apparaître.
  const all = await prisma.supplyList.findMany({
    where: {
      status: "PUBLISHED",
      school: {
        isActive: true,
        city: "Mbanga",
      },
    },
    include: {
      schoolClass: true,
    },
  });

  console.log(
    "Listes publiées à Mbanga :",
    all.length,
    "(attendu : 1, pas le brouillon)",
  );

  // Détail d'une liste : école, classe, articles et auteur de publication.
  const classeSixieme = await prisma.schoolClass.findFirstOrThrow({
    where: {
      name: "6ème A",
      school: {
        name: "Collège Saint Joseph",
      },
    },
  });

  const detail = await prisma.supplyList.findFirstOrThrow({
    where: {
      classId: classeSixieme.id,
      schoolYear: "2026-2027",
    },
    include: {
      school: true,
      schoolClass: true,
      items: true,
      publishedBy: {
        select: {
          name: true,
        },
      },
    },
  });

  console.log(
    `${detail.school.name} — ${detail.schoolClass.name} — publiée par ${detail.publishedBy?.name}`,
  );

  console.log("Articles :", detail.items.length, "(attendu : 7)");

  // Écoles sans aucune liste (futur tableau de bord).
  const sansListe = await prisma.school.findMany({
    where: {
      isActive: true,
      lists: {
        none: {},
      },
    },
  });

  console.log(
    "Écoles actives sans liste :",
    sansListe.map((school: School) => school.name),
  );
}

main()
  .catch((error) => {
    console.error("Erreur pendant les tests de requêtes :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
