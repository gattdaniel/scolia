
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function MesDemandesPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/connexion");
  }

  const demandes = await prisma.schoolCreationRequest.findMany({
    where: {
      requestedById: session.user.id,
    },
    orderBy: {
      requestedAt: "desc",
    },
  });

  return (
    <main className="min-h-screen bg-[#F4F7FC] px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-3xl font-bold text-[#102D63]">
          Mes demandes d'établissements
        </h1>

        <p className="mt-3 text-slate-600">
          Retrouvez ici l'état de vos demandes de création
          d'établissements.
        </p>

        {demandes.length === 0 ? (
          <div className="mt-8 rounded-xl border bg-white p-6">
            <p className="text-slate-600">
              Vous n'avez soumis aucune demande pour le moment.
            </p>
          </div>
        ) : (
          <div className="mt-8 space-y-5">
            {demandes.map((demande) => (
              <div
                key={demande.id}
                className="rounded-xl border bg-white p-6 shadow-sm"
              >
                <h2 className="text-xl font-semibold text-[#102D63]">
                  {demande.name}
                </h2>

                <p className="mt-2 text-slate-600">
                  Ville : {demande.city}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  Soumise le :{" "}
                  {demande.requestedAt.toLocaleDateString("fr-FR")}
                </p>

                <p className="mt-4 font-medium">
                  Statut : {demande.status}
                </p>

                {demande.status === "REJECTED" && (
                  <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-4">
                    <p className="font-semibold text-red-800">
                      Motif du rejet
                    </p>

                    <p className="mt-2 text-red-700">
                      {demande.reviewNote ||
                        "Aucun motif communiqué."}
                    </p>
                  </div>
                )}

                {demande.status === "REJECTED" && (
                  <Link
                    href={`/espaceEtablissement/mes-demandes/${demande.id}/modifier`}
                    className="mt-5 inline-block rounded-lg bg-[#1764E8] px-5 py-3 font-semibold text-white"
                  >
                    Modifier et renvoyer ma demande
                  </Link>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
