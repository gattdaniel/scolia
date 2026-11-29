import { headers } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return NextResponse.redirect(new URL("/connexion", request.url));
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
    return NextResponse.redirect(new URL("/connexion", request.url));
  }

  if (user.isPlatformAdmin) {
    return NextResponse.redirect(new URL("/admin", request.url));
  }

  if (user.memberships.length === 0) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (user.memberships.length > 1) {
    return NextResponse.redirect(
      new URL("/selection-etablissement", request.url),
    );
  }

  const schoolId = user.memberships[0].schoolId;

  const response = NextResponse.redirect(
    new URL("/espace-etablissement", request.url),
  );

  response.cookies.set("scolia-school-id", String(schoolId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  return response;
}
