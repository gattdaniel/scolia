import { prisma } from "../lib/prisma";

async function expectFail(name: string, fn: () => Promise<unknown>) {
  try {
    await fn();
    console.log(`❌ ${name} : aurait dû être refusé !`);
  } catch (error: unknown) {
    const code =
      typeof error === "object" && error !== null && "code" in error
        ? String(error.code)
        : "erreur";

    console.log(`✅ ${name} : refusé (${code})`);
  }
}

async function main() {
  const stJoseph = await prisma.school.findFirstOrThrow({
    where: {
      name: "Collège Saint Joseph",
    },
  });

  const tchoua = await prisma.user.findFirstOrThrow({
    where: {
      email: "tchoua@scolia.test",
    },
  });

  const classeSixieme = await prisma.schoolClass.findFirstOrThrow({
    where: {
      schoolId: stJoseph.id,
      name: "6ème A",
    },
  });

  // Une liste ne peut pas exister deux fois
  // pour la même école, classe et année scolaire.
  await expectFail("Liste en double (même école, classe, année)", () =>
    prisma.supplyList.create({
      data: {
        schoolId: stJoseph.id,
        classId: classeSixieme.id,
        schoolYear: "2026-2027",
        createdById: tchoua.id,
      },
    }),
  );

  // Une école inexistante ne peut pas être référencée.
  await expectFail("Liste rattachée à une école inexistante", () =>
    prisma.supplyList.create({
      data: {
        schoolId: 99999,
        classId: classeSixieme.id,
        schoolYear: "2026-2027",
        createdById: tchoua.id,
      },
    }),
  );

  // Une école qui possède des listes ne peut pas être supprimée.
  await expectFail("Suppression d'une école qui a des listes", () =>
    prisma.school.delete({
      where: {
        id: stJoseph.id,
      },
    }),
  );

  // Un utilisateur auteur de listes ne peut pas être supprimé.
  await expectFail("Suppression d'un utilisateur auteur de listes", () =>
    prisma.user.delete({
      where: {
        id: tchoua.id,
      },
    }),
  );

  // Un utilisateur ne peut pas avoir deux adhésions à la même école.
  await expectFail(
    "Deux adhésions pour le même couple utilisateur / école",
    () =>
      prisma.schoolMembership.create({
        data: {
          userId: tchoua.id,
          schoolId: stJoseph.id,
        },
      }),
  );

  // Deux utilisateurs ne peuvent pas partager le même e-mail.
  await expectFail("Deux utilisateurs avec le même e-mail", () =>
    prisma.user.create({
      data: {
        name: "Doublon",
        email: "tchoua@scolia.test",
      },
    }),
  );

  // Test qui doit réussir :
  // supprimer une liste supprime également ses articles (Cascade).
  const temp = await prisma.supplyList.create({
    data: {
      schoolId: stJoseph.id,
      classId: classeSixieme.id,
      schoolYear: "TEST-CASCADE",
      createdById: tchoua.id,
      items: {
        create: [
          {
            label: "Article temporaire",
          },
        ],
      },
    },
  });

  await prisma.supplyList.delete({
    where: {
      id: temp.id,
    },
  });

  const articlesRestants = await prisma.supplyItem.count({
    where: {
      listId: temp.id,
    },
  });

  console.log(
    articlesRestants === 0
      ? "✅ Cascade : les articles ont suivi leur liste"
      : "❌ Cascade : articles restants !",
  );
}

main()
  .catch((error) => {
    console.error("Erreur pendant les tests de contraintes :", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
