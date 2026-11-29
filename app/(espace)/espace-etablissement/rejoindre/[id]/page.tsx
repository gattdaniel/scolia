import Link from "next/link";
import { notFound } from "next/navigation";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { demanderRattachement } from "./actions";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ erreur?: string }>;
};

export default async function DetailEtablissement({
  params,
  searchParams,
}: Props) {
  const { id } = await params;
  const { erreur } = await searchParams;

  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return null;
  }

  const schoolId = Number(id);

  if (!Number.isInteger(schoolId) || schoolId <= 0) {
    notFound();
  }

  const etablissement = await prisma.school.findFirst({
    where: {
      id: schoolId,
      status: "VERIFIED",
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      city: true,
      type: true,
      language: true,
    },
  });

  if (!etablissement) {
    notFound();
  }

  const demande = await prisma.schoolMembership.findUnique({
    where: {
      userId_schoolId: {
        userId: session.user.id,
        schoolId,
      },
    },
  });

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <Link
        href="/espace-etablissement/rejoindre"
        className="text-sm font-semibold text-brand hover:underline"
      >
        ← Retour aux résultats
      </Link>

      <section className="mt-6 rounded-2xl border border-blue-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-tint text-brand">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              className="h-7 w-7"
              aria-hidden="true"
            >
              <path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-5h6v5M9 9h.01M15 9h.01M9 12h.01M15 12h.01" />
            </svg>
          </span>

          <div>
            <h1 className="text-xl font-extrabold text-navy sm:text-2xl">
              {etablissement.name}
            </h1>

            <p className="mt-1 text-sm text-ink">
              {etablissement.city}
              {etablissement.type ? ` · ${etablissement.type}` : ""}
            </p>

            {etablissement.language && (
              <p className="mt-1 text-sm text-ink">
                Langue : {etablissement.language}
              </p>
            )}

            <span className="mt-3 inline-block rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
              Établissement vérifié
            </span>
          </div>
        </div>

        <div className="mt-8 border-t border-blue-50 pt-6">
          <h2 className="text-lg font-bold text-navy">
            Demander à gérer cet établissement
          </h2>

          <p className="mt-2 text-sm leading-6 text-ink">
            Vous souhaitez devenir le directeur vérifié de cet établissement sur
            Scolia ? Vous pouvez soumettre une demande de rattachement.
          </p>

          <div className="mt-5 rounded-xl bg-panel p-4">
            <h3 className="text-sm font-bold text-navy">
              Comment se déroule la vérification ?
            </h3>

            <ul className="mt-3 space-y-2 text-sm text-ink">
              <li>• Vous soumettez votre demande.</li>
              <li>• L'administration Scolia examine votre autorisation.</li>
              <li>• Vous recevez une décision après vérification.</li>
            </ul>
          </div>

          {erreur === "demande-refusee" && (
            <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700">
              Votre précédente demande a été refusée. Contactez l'administration
              Scolia pour connaître les modalités d'une nouvelle demande.
            </p>
          )}

          {demande?.status === "PENDING" && (
            <p className="mt-5 rounded-lg bg-amber-50 p-4 text-sm font-medium text-amber-800">
              Votre demande de rattachement est déjà en attente de vérification.
            </p>
          )}

          {demande?.status === "REJECTED" && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
              <p className="font-semibold text-red-800">
                Votre précédente demande a été refusée.
              </p>

              <p className="mt-2 text-sm text-red-700">
                Motif du refus :{" "}
                {demande.verificationNote || "Aucun motif communiqué."}
              </p>

              <Link
                href={`/espace-etablissement/rejoindre/${etablissement.id}/modifier`}
                className="mt-4 inline-block rounded-lg bg-[#1764E8] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Modifier et renvoyer ma demande
              </Link>
            </div>
          )}

          {demande?.status === "REJECTED" && (
            <div className="mt-5 rounded-xl bg-red-50 p-4">
              <p className="font-semibold text-red-800">
                Votre précédente demande a été refusée.
              </p>
              <p className="mt-2 text-sm text-red-700">
                Contactez l'administration Scolia pour connaître le motif du
                refus et les possibilités de régularisation.
              </p>
            </div>
          )}
          {!demande && (
            <>
              {erreur && (
                <p
                  role="alert"
                  className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                >
                  {erreur === "fonction" &&
                    "Veuillez sélectionner une fonction valide."}
                  {erreur === "telephone" &&
                    "Veuillez saisir un numéro de téléphone professionnel valide."}
                  {erreur === "message" &&
                    "Votre message ne doit pas dépasser 500 caractères."}
                  {erreur === "declaration" &&
                    "Veuillez confirmer votre déclaration avant de continuer."}
                  {erreur === "demande-refusee" &&
                    "Votre précédente demande a été refusée. Contactez l'administration Scolia."}
                </p>
              )}

              <form action={demanderRattachement} className="mt-6 space-y-5">
                <input type="hidden" name="schoolId" value={etablissement.id} />

                <div>
                  <label className="block text-sm font-semibold text-navy">
                    Nom complet
                  </label>
                  <input
                    value={session.user.name}
                    readOnly
                    className="mt-1 w-full rounded-xl border border-blue-100 bg-slate-50 px-3 py-2.5 text-sm text-slate-600"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Ce nom provient de votre compte Scolia.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="fonction"
                    className="block text-sm font-semibold text-navy"
                  >
                    Votre fonction dans l'établissement
                  </label>
                  <select
                    id="fonction"
                    name="fonction"
                    required
                    defaultValue=""
                    className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm text-navy focus:border-brand focus:outline-none"
                  >
                    <option value="" disabled>
                      Sélectionner votre fonction
                    </option>
                    <option value="Directeur">Directeur</option>
                    <option value="Proviseur">Proviseur</option>
                    <option value="Principal">Principal</option>
                    <option value="Promoteur">Promoteur / propriétaire</option>
                    <option value="Autre">Autre fonction</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="telephone"
                    className="block text-sm font-semibold text-navy"
                  >
                    Téléphone professionnel
                  </label>
                  <input
                    id="telephone"
                    name="telephone"
                    type="tel"
                    required
                    maxLength={20}
                    placeholder="Ex. : +237 6XX XX XX XX"
                    className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm text-navy focus:border-brand focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    Ce numéro pourra être utilisé par l'administration pour
                    vérifier votre demande.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="message"
                    className="block text-sm font-semibold text-navy"
                  >
                    Message complémentaire
                    <span className="ml-1 font-normal text-slate-400">
                      (facultatif)
                    </span>
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    maxLength={500}
                    placeholder="Présentez brièvement votre lien avec cet établissement..."
                    className="mt-1 w-full rounded-xl border border-blue-100 bg-white px-3 py-2.5 text-sm text-navy focus:border-brand focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-slate-500">
                    500 caractères maximum.
                  </p>
                </div>

                <label className="flex items-start gap-3 rounded-xl bg-panel p-4 text-sm text-ink">
                  <input
                    type="checkbox"
                    name="declaration"
                    required
                    className="mt-1 h-4 w-4 accent-[#1764E8]"
                  />
                  <span>
                    Je certifie que les informations fournies sont exactes et
                    que je suis habilité à demander la gestion de cet
                    établissement.
                  </span>
                </label>

                <button
                  type="submit"
                  className="w-full rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-dark sm:w-auto"
                >
                  Soumettre ma demande
                </button>
              </form>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
