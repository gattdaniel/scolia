import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getEtablissementActif() {
  // 1. Vérifier la session de l'utilisateur
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  // 2. Récupérer ses établissements accessibles
  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      isActive: true,
      isPlatformAdmin: true,
      memberships: {
        where: {
          role: "DIRECTOR",
          status: "VERIFIED",
          school: {
            isActive: true,
            status: "VERIFIED",
          },
        },
        select: {
          school: {
            select: {
              id: true,
              name: true,
              city: true,
            },
          },
        },
      },
    },
  });

  // 3. Vérifier le compte
  if (!user || !user.isActive) {
    redirect("/connexion");
  }

  if (user.isPlatformAdmin) {
    redirect("/admin");
  }

  const etablissements = user.memberships.map(
    (membership) => membership.school,
  );

  if (etablissements.length === 0) {
    redirect("/");
  }

  // 4. Lire l'établissement sélectionné
  const cookieStore = await cookies();
  const selectedSchoolId = cookieStore.get("scolia-school-id")?.value;

  // 5. Si le directeur possède un seul établissement,
  // celui-ci devient automatiquement son établissement actif.
  if (etablissements.length === 1) {
    return etablissements[0];
  }

  // 6. Si plusieurs établissements existent,
  // vérifier que le choix correspond à une adhésion autorisée.
  const etablissementActif = etablissements.find(
    (etablissement) => String(etablissement.id) === selectedSchoolId,
  );

  if (!etablissementActif) {
    redirect("/selection-etablissement");
  }

  return etablissementActif;
}
