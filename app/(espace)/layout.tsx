import type { ReactNode } from "react";
import { headers, cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Sidebar from "@/app/components/espace/Sidebar";

export const instant = false;

export default async function EspaceLayout({
  children,
}: {
  children: ReactNode;
}) {
  // Attendre une véritable requête utilisateur avant
  // d'exécuter les vérifications dynamiques de cet espace.
  await connection();

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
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
          id: true,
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

  if (!user || !user.isActive) {
    redirect("/connexion");
  }

  if (user.isPlatformAdmin) {
    redirect("/admin");
  }

  if (user.memberships.length === 0) {
    redirect("/");
  }

  const cookieStore = await cookies();
  const selectedSchoolId = cookieStore.get("scolia-school-id")?.value;

  if (user.memberships.length > 1) {
    const membershipSelected = user.memberships.find(
      (membership) => String(membership.school.id) === selectedSchoolId,
    );

    if (!membershipSelected) {
      redirect("/selection-etablissement");
    }
  }

  return (
    <div className="min-h-screen">
      <Sidebar />

      <main className="min-h-screen bg-[#F4F7FC] lg:ml-64">{children}</main>
    </div>
  );
}
