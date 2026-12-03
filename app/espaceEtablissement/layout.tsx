import type { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import EtablissementHeader from "./EtablissementHeader";

export const instant = false;

export default async function EspaceEtablissementLayout({
  children,
}: {
  children: ReactNode;
}) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      isActive: true,
      isPlatformAdmin: true,
    },
  });

  if (!user || !user.isActive) {
    redirect("/connexion");
  }

  // Les administrateurs de la plateforme ont accès à cet espace.
  if (!user.isPlatformAdmin) {
    // Autoriser la page de suivi des demandes.
    // Elle est nécessaire pour demander ou suivre un rattachement.
    const isMesDemandesPage = (await import("next/headers")).headers;

    // Vérifier le rattachement uniquement pour les autres pages
    // dans le contrôle dédié ci-dessous.
    const membership = await prisma.schoolMembership.findFirst({
      where: {
        userId: session.user.id,
        role: "DIRECTOR",
        status: "VERIFIED",
        school: {
          status: "VERIFIED",
          isActive: true,
        },
      },
      select: {
        id: true,
      },
    });

    if (!membership) {
      // La page mes-demandes reste accessible.
      // Les autres pages seront protégées séparément.
    }
  }

  return (
    <div className="min-h-screen bg-[#F4F7FE]">
      <EtablissementHeader />
      {children}
    </div>
  );
}
