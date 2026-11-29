import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.json({ destination: "/connexion" }, { status: 401 });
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
          schoolId: true,
        },
      },
    },
  });

  if (!user || !user.isActive) {
    return NextResponse.json({ destination: "/connexion" }, { status: 403 });
  }

  if (user.isPlatformAdmin) {
    return NextResponse.json({ destination: "/admin" });
  }

  if (user.memberships.length > 0) {
    return NextResponse.json({
      destination: "/espace-etablissement",
    });
  }

  return NextResponse.json({
    destination: "/",
  });
}
