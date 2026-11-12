import { prisma } from "../lib/prisma";

async function main() {
  await prisma.supplyItem.deleteMany();
  await prisma.supplyList.deleteMany();
  await prisma.schoolMembership.deleteMany();
  await prisma.school.deleteMany();
  await prisma.user.deleteMany();

  // Utilisateurs
  const admin = await prisma.user.create({
    data: {
      name: "Administrateur Scolia",
      email: "admin@scolia.test",
      isPlatformAdmin: true,
    },
  });
  const tchoua = await prisma.user.create({
    data: {
      name: "M. Tchoua",
      email: "tchoua@scolia.test",
      phone: "+237600000001",
    },
  });
  const ngo = await prisma.user.create({
    data: { name: "Mme Ngo", email: "ngo@scolia.test" },
  });

  // Écoles
  const stJoseph = await prisma.school.create({
    data: {
      name: "Collège Saint Joseph",
      city: "Mbanga",
      type: "Privé confessionnel",
      language: "Français",
    },
  });
  const prosperite = await prisma.school.create({
    data: {
      name: "École Bilingue La Prospérité",
      city: "Douala",
      type: "Privé laïc",
      language: "Bilingue",
    },
  });
  await prisma.school.create({
    data: {
      name: "Lycée Moderne de Mbanga",
      city: "Mbanga",
      type: "Public",
      language: "Français",
    },
  });
  await prisma.school.create({
    data: { name: "École désactivée (test)", city: "Mbanga", isActive: false },
  });

  // Adhésions : un directeur vérifié, un en attente
  await prisma.schoolMembership.create({
    data: {
      userId: tchoua.id,
      schoolId: stJoseph.id,
      status: "VERIFIED",
      verifiedAt: new Date(),
      verifiedById: admin.id,
      verificationNote: "Vérifié par appel au secrétariat (donnée de test)",
    },
  });
  await prisma.schoolMembership.create({
    data: { userId: ngo.id, schoolId: prosperite.id }, // PENDING par défaut
  });

  // Une liste publiée avec ses articles
  await prisma.supplyList.create({
    data: {
      schoolId: stJoseph.id,
      className: "6ème A",
      schoolYear: "2026-2027",
      status: "PUBLISHED",
      publishedAt: new Date(),
      createdById: tchoua.id,
      publishedById: tchoua.id,
      items: {
        create: [
          {
            subject: "Français",
            label: "Cahier",
            details: "200 pages, grand format",
            quantity: 2,
          },
          {
            subject: "Français",
            label: "Livre",
            details: "Lecture : Le Petit Prince",
            quantity: 1,
          },
          {
            subject: "Mathématiques",
            label: "Cahier",
            details: "200 pages, grand format",
            quantity: 2,
          },
          {
            subject: "Mathématiques",
            label: "Règle",
            details: "30 cm",
            quantity: 1,
          },
          {
            subject: "Anglais",
            label: "Cahier",
            details: "100 pages, grand format",
            quantity: 2,
          },
          {
            subject: "Anglais",
            label: "Dictionnaire",
            details: "Anglais-Français",
            quantity: 1,
          },
          {
            subject: "Sciences de la vie et de la terre",
            label: "Matériel",
            details: "Trousse de dissection",
            quantity: 1,
            isOptional: true,
          },
        ],
      },
    },
  });

  // Une liste en brouillon (ne doit pas apparaître côté parents)
  await prisma.supplyList.create({
    data: {
      schoolId: stJoseph.id,
      className: "5ème B",
      schoolYear: "2026-2027",
      status: "DRAFT",
      createdById: tchoua.id,
      items: {
        create: [
          {
            subject: "Français",
            label: "Cahier",
            details: "100 pages",
            quantity: 2,
          },
        ],
      },
    },
  });

  console.log("Seed terminé.");
}

main().finally(() => prisma.$disconnect());
