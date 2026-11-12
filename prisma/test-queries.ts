import { prisma } from "../lib/prisma";

async function main() {
  // Recherche d'un parent : listes publiées, écoles actives, ville et nom
  const results = await prisma.supplyList.findMany({
    where: {
      status: "PUBLISHED",
      schoolYear: "2026-2027",
      school: {
        isActive: true,
        city: "Mbanga",
        name: { contains: "joseph", mode: "insensitive" },
      },
    },
    include: { school: true },
  });
  console.log("Résultats de recherche :", results.length, "(attendu : 1)");

  // Le brouillon et l'école désactivée ne doivent pas apparaître
  const all = await prisma.supplyList.findMany({
    where: { status: "PUBLISHED", school: { isActive: true, city: "Mbanga" } },
  });
  console.log(
    "Listes publiées à Mbanga :",
    all.length,
    "(attendu : 1, pas le brouillon)",
  );

  // Détail d'une liste : école, articles, qui l'a publiée
  const detail = await prisma.supplyList.findFirstOrThrow({
    where: { className: "6ème A", schoolYear: "2026-2027" },
    include: {
      school: true,
      items: true,
      publishedBy: { select: { name: true } },
    },
  });
  console.log(
    `${detail.school.name} — ${detail.className} — publiée par ${detail.publishedBy?.name}`,
  );
  console.log("Articles :", detail.items.length, "(attendu : 7)");

  // Écoles sans aucune liste (futur tableau de bord)
  const sansListe = await prisma.school.findMany({
    where: { isActive: true, lists: { none: {} } },
  });
  console.log(
    "Écoles actives sans liste :",
    sansListe.map((s) => s.name),
  );
}

main().finally(() => prisma.$disconnect());
