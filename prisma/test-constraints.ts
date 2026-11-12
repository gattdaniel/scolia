import { prisma } from "../lib/prisma";

async function expectFail(name: string, fn: () => Promise<unknown>) {
  try {
    await fn();
    console.log(`❌ ${name} : aurait dû être refusé !`);
  } catch (e: any) {
    console.log(`✅ ${name} : refusé (${e.code ?? "erreur"})`);
  }
}

async function main() {
  const stJoseph = await prisma.school.findFirstOrThrow({ where: { name: "Collège Saint Joseph" } });
  const tchoua = await prisma.user.findFirstOrThrow({ where: { email: "tchoua@scolia.test" } });

  await expectFail("Liste en double (même école, classe, année)", () =>
    prisma.supplyList.create({
      data: { schoolId: stJoseph.id, className: "6ème A", schoolYear: "2026-2027", createdById: tchoua.id },
    }));

  await expectFail("Liste rattachée à une école inexistante", () =>
    prisma.supplyList.create({
      data: { schoolId: 99999, className: "4ème", schoolYear: "2026-2027", createdById: tchoua.id },
    }));

  await expectFail("Suppression d'une école qui a des listes", () =>
    prisma.school.delete({ where: { id: stJoseph.id } }));

  await expectFail("Suppression d'un utilisateur auteur de listes", () =>
    prisma.user.delete({ where: { id: tchoua.id } }));

  await expectFail("Deux adhésions pour le même couple utilisateur / école", () =>
    prisma.schoolMembership.create({ data: { userId: tchoua.id, schoolId: stJoseph.id } }));

  await expectFail("Deux utilisateurs avec le même e-mail", () =>
    prisma.user.create({ data: { name: "Doublon", email: "tchoua@scolia.test" } }));

  // Test qui doit RÉUSSIR : supprimer une liste supprime ses articles (Cascade)
  const temp = await prisma.supplyList.create({
    data: {
      schoolId: stJoseph.id, className: "TEST", schoolYear: "2026-2027", createdById: tchoua.id,
      items: { create: [{ label: "Article temporaire" }] },
    },
  });
  await prisma.supplyList.delete({ where: { id: temp.id } });
  const left = await prisma.supplyItem.count({ where: { listId: temp.id } });
  console.log(left === 0 ? "✅ Cascade : les articles ont suivi leur liste" : "❌ Cascade : articles restants !");
}

main().finally(() => prisma.$disconnect());