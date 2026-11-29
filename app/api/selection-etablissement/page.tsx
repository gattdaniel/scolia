import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

async function choisirEtablissement(formData: FormData) {
  "use server";

  const schoolId = Number(formData.get("schoolId"));

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    redirect("/selection-etablissement");
  }

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  const membership = await prisma.schoolMembership.findFirst({
    where: {
      userId: session.user.id,
      role: "DIRECTOR",
      status: "VERIFIED",
      schoolId,
      school: {
        isActive: true,
        status: "VERIFIED",
      },
    },
    select: {
      schoolId: true,
    },
  });

  if (!membership) {
    redirect("/selection-etablissement");
  }

  const cookieStore = await cookies();

  cookieStore.set("scolia-school-id", String(schoolId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });

  redirect("/espace-etablissement");
}

export default async function SelectionEtablissementPage() {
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

  const etablissements = user.memberships.map(
    (membership) => membership.school,
  );

  if (etablissements.length === 0) {
    redirect("/");
  }

  if (etablissements.length === 1) {
    redirect("/api/selection-etablissement/automatique");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F4F7FC] px-4 py-12">
      <div className="w-full max-w-3xl">
        <div className="mb-8 text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[#0352E6]">
            SCOLIA
          </p>

          <h1 className="mt-3 text-3xl font-bold text-[#102D63]">
            Choisir un établissement
          </h1>

          <p className="mt-3 text-sm text-slate-500">
            Sélectionnez l&apos;établissement que vous souhaitez gérer.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {etablissements.map((etablissement) => (
            <form action={choisirEtablissement} key={etablissement.id}>
              <input type="hidden" name="schoolId" value={etablissement.id} />

              <button
                type="submit"
                className="w-full rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-[#0352E6] hover:shadow-md"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#E2EEFE] text-xl font-bold text-[#0352E6]">
                  {etablissement.name.charAt(0).toUpperCase()}
                </div>

                <h2 className="text-lg font-bold text-[#102D63]">
                  {etablissement.name}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {etablissement.city}
                </p>

                <p className="mt-5 text-sm font-semibold text-[#0352E6]">
                  Gérer cet établissement →
                </p>
              </button>
            </form>
          ))}
        </div>
      </div>
    </main>
  );
}
