import { prisma } from "@/lib/prisma";
import MembershipActions from "./MembershipActions";

export default async function RattachementsPage() {
  const demandes = await prisma.schoolMembership.findMany({
    where: {
      status: "PENDING",
    },
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
      school: {
        select: {
          name: true,
          city: true,
        },
      },
    },
    orderBy: {
      requestedAt: "desc",
    },
  });

  return (
    <main className="relative isolate mx-auto w-full max-w-7xl space-y-8 overflow-hidden rounded-3xl bg-[radial-gradient(ellipse_at_top_left,rgba(59,130,246,0.16),transparent_40%),radial-gradient(ellipse_at_bottom_right,rgba(99,102,241,0.10),transparent_40%),linear-gradient(135deg,#EDF4FF_0%,#F8FAFF_50%,#EEF4FF_100%)] px-4 py-8 sm:px-6 lg:px-8">
      {/* En-tête */}
      <header className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white/80 px-4 py-2 text-sm shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-brand" />
            <span className="text-ink">Administration</span>
            <span className="text-blue-300">/</span>
            <span className="font-semibold text-brand">Rattachements</span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">
            Demandes de rattachement
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Examinez les demandes des directeurs souhaitant être associés à un
            établissement sur Scolia.
          </p>
        </div>

        <div className="flex w-fit items-center gap-3 rounded-2xl border border-blue-100 bg-white px-5 py-4 shadow-sm">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E2EEFE] text-brand">
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </div>

          <div>
            <p className="text-2xl font-extrabold leading-none text-navy">
              {demandes.length}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500">
              En attente
            </p>
          </div>
        </div>
      </header>

      {/* Liste des demandes */}
      <section className="space-y-5">
        <div>
          <h2 className="text-lg font-bold text-navy">Demandes à examiner</h2>
          <p className="mt-1 text-sm text-slate-500">
            Les demandes sont classées de la plus récente à la plus ancienne.
          </p>
        </div>

        {demandes.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-6 py-14 text-center shadow-sm">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E2EEFE] text-brand">
              <svg
                className="h-7 w-7"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M9 12l2 2 4-4" />
                <circle cx="12" cy="12" r="10" />
              </svg>
            </div>

            <h3 className="mt-4 font-bold text-navy">
              Aucune demande en attente
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
              Toutes les demandes de rattachement ont été examinées. Les
              nouvelles demandes apparaîtront ici.
            </p>
          </div>
        ) : (
          <div className="grid gap-5">
            {demandes.map((demande) => (
              <article
                key={demande.id}
                className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm transition-shadow hover:shadow-md"
              >
                {/* Établissement */}
                <div className="flex flex-col gap-3 border-b border-blue-50 bg-[#F4F8FF] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <div className="flex items-start gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-brand shadow-sm">
                      <svg
                        className="h-5 w-5"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M3 21h18" />
                        <path d="M5 21V7l8-4v18" />
                        <path d="M19 21V11l-6-4" />
                        <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                      </svg>
                    </div>

                    <div>
                      <h3 className="font-bold text-navy">
                        {demande.school.name}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-500">
                        <svg
                          className="h-3.5 w-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
                          <circle cx="12" cy="10" r="2.5" />
                        </svg>
                        {demande.school.city}
                      </p>
                    </div>
                  </div>

                  <span className="w-fit rounded-full border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                    En attente
                  </span>
                </div>

                {/* Informations du directeur */}
                <div className="px-5 py-5 sm:px-6">
                  <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Représentant demandeur
                  </p>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-blue-100 bg-[#E2EEFE] text-sm font-extrabold text-brand">
                        {demande.user.name?.charAt(0).toUpperCase() || "?"}
                      </div>

                      <div>
                        <p className="font-semibold text-navy">
                          {demande.user.name || "Nom non renseigné"}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-500">
                          {demande.user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Actions existantes */}
                  <div className="mt-5 border-t border-blue-50 pt-4">
                    <MembershipActions membershipId={demande.id} />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
