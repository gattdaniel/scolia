import type { ReactNode } from "react";
import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import AdminSidebar from "./AdminSidebar";

async function AdminAccess({ children }: { children: ReactNode }) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      isPlatformAdmin: true,
      isActive: true,
    },
  });

  if (!user || !user.isActive || !user.isPlatformAdmin) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FC] lg:flex-row">
      <div className="shrink-0 lg:sticky lg:top-0 lg:h-screen">
        <AdminSidebar />
      </div>

      <div className="min-w-0 flex-1 lg:ml-64 lg:h-screen lg:overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          Chargement de l&apos;administration...
        </div>
      }
    >
      <AdminAccess>{children}</AdminAccess>
    </Suspense>
  );
}
