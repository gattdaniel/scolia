
import { prisma } from "@/lib/prisma";
import { getEtablissementActif } from "@/lib/etablissements/get-etablissement-actif";
import GestionMatieres from "./GestionMatieres";

export default async function MatieresPage() {
  const etablissement = await getEtablissementActif();

  const classes = await prisma.schoolClass.findMany({
    where: {
      schoolId: etablissement.id,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      subjects: {
        select: {
          id: true,
          name: true,
          isActive: true,
        },
        orderBy: {
          name: "asc",
        },
      },
    },
    orderBy: {
      name: "asc",
    },
  });

  return (
    <main className="space-y-8">
      <div>
        <p className="text-sm font-medium text-[#0352E6]">
          Espace établissement
        </p>

        <h1 className="mt-2 text-2xl font-bold text-[#102D63]">
          Mes matières
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Gérez les matières associées aux différentes classes de votre
          établissement.
        </p>

        <p className="mt-2 text-sm font-semibold text-[#102D63]">
          {etablissement.name}
        </p>
      </div>

      <GestionMatieres classes={classes} />
    </main>
  );
}
