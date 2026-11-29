import { prisma } from "../lib/prisma";

async function main() {
  // Nettoyage des anciennes données de test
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
    data: {
      name: "Mme Ngo",
      email: "ngo@scolia.test",
    },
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
    data: {
      name: "École désactivée (test)",
      city: "Mbanga",
      isActive: false,
    },
  });

  // Adhésions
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
    data: {
      userId: ngo.id,
      schoolId: prosperite.id,
    },
  });

  // Classes
  const classeSixieme = await prisma.schoolClass.create({
    data: {
      schoolId: stJoseph.id,
      name: "6ème A",
      level: "SECONDARY",
    },
  });

  const classeCinquieme = await prisma.schoolClass.create({
    data: {
      schoolId: stJoseph.id,
      name: "5ème B",
      level: "SECONDARY",
    },
  });

  // Matières de la classe de 6ème A
  const francais = await prisma.subject.create({
    data: {
      name: "Français",
      classId: classeSixieme.id,
    },
  });

  const mathematiques = await prisma.subject.create({
    data: {
      name: "Mathématiques",
      classId: classeSixieme.id,
    },
  });

  const anglais = await prisma.subject.create({
    data: {
      name: "Anglais",
      classId: classeSixieme.id,
    },
  });

  const svt = await prisma.subject.create({
    data: {
      name: "Sciences de la vie et de la terre",
      classId: classeSixieme.id,
    },
  });

  // Matière de la classe de 5ème B
  const francaisCinquieme = await prisma.subject.create({
    data: {
      name: "Français",
      classId: classeCinquieme.id,
    },
  });

  // Liste publiée de 6ème A
  await prisma.supplyList.create({
    data: {
      schoolId: stJoseph.id,
      classId: classeSixieme.id,
      schoolYear: "2026-2027",
      status: "PUBLISHED",
      publishedAt: new Date(),
      createdById: tchoua.id,
      publishedById: tchoua.id,
      items: {
        create: [
          {
            subjectId: francais.id,
            label: "Cahier",
            details: "200 pages, grand format",
            quantity: 2,
          },
          {
            subjectId: francais.id,
            label: "Livre",
            details: "Lecture : Le Petit Prince",
            quantity: 1,
          },
          {
            subjectId: mathematiques.id,
            label: "Cahier",
            details: "200 pages, grand format",
            quantity: 2,
          },
          {
            subjectId: mathematiques.id,
            label: "Règle",
            details: "30 cm",
            quantity: 1,
          },
          {
            subjectId: anglais.id,
            label: "Cahier",
            details: "100 pages, grand format",
            quantity: 2,
          },
          {
            subjectId: anglais.id,
            label: "Dictionnaire",
            details: "Anglais-Français",
            quantity: 1,
          },
          {
            subjectId: svt.id,
            label: "Matériel",
            details: "Trousse de dissection",
            quantity: 1,
            isOptional: true,
          },
        ],
      },
    },
  });

  // Liste en brouillon de 5ème B
  await prisma.supplyList.create({
    data: {
      schoolId: stJoseph.id,
      classId: classeCinquieme.id,
      schoolYear: "2026-2027",
      status: "DRAFT",
      createdById: tchoua.id,
      items: {
        create: [
          {
            subjectId: francaisCinquieme.id,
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

main()
  .catch((error) => {
    console.error("Erreur pendant le seed :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
