"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type NouveauStatut = "CONFIRMED" | "CANCELLED" | "FULFILLED";

type ResultatAction = {
  success: boolean;
  message: string;
};

export async function modifierStatutReservation(
  reservationId: number,
  nouveauStatut: NouveauStatut,
): Promise<ResultatAction> {
  try {
    // 1. Vérifier la session de l'utilisateur
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session) {
      return {
        success: false,
        message: "Vous devez être connecté pour effectuer cette action.",
      };
    }

    // 2. Vérifier que l'utilisateur est un administrateur actif
    const utilisateur = await prisma.user.findUnique({
      where: {
        id: session.user.id,
      },
      select: {
        isPlatformAdmin: true,
        isActive: true,
      },
    });

    if (!utilisateur || !utilisateur.isPlatformAdmin || !utilisateur.isActive) {
      return {
        success: false,
        message: "Vous n'êtes pas autorisé à modifier cette réservation.",
      };
    }

    // 3. Vérifier les paramètres reçus
    if (!Number.isInteger(reservationId) || reservationId <= 0) {
      return {
        success: false,
        message: "Identifiant de réservation invalide.",
      };
    }

    const statutsAutorises: NouveauStatut[] = [
      "CONFIRMED",
      "CANCELLED",
      "FULFILLED",
    ];

    if (!statutsAutorises.includes(nouveauStatut)) {
      return {
        success: false,
        message: "Le statut demandé est invalide.",
      };
    }

    // 4. Récupérer la réservation
    const reservation = await prisma.packReservation.findUnique({
      where: {
        id: reservationId,
      },
      select: {
        id: true,
        status: true,
      },
    });

    if (!reservation) {
      return {
        success: false,
        message: "Cette réservation n'existe pas.",
      };
    }

    // 5. Vérifier les transitions autorisées
    const transitionsAutorisees: Record<string, NouveauStatut[]> = {
      PENDING: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["FULFILLED", "CANCELLED"],
      CANCELLED: [],
      FULFILLED: [],
    };

    const transitionsPossibles =
      transitionsAutorisees[reservation.status] ?? [];

    if (!transitionsPossibles.includes(nouveauStatut)) {
      return {
        success: false,
        message: "Cette modification de statut n'est pas autorisée.",
      };
    }

    // 6. Modifier le statut uniquement si celui-ci n'a pas changé
    // entre-temps (protection contre les modifications concurrentes).
    const resultat = await prisma.packReservation.updateMany({
      where: {
        id: reservationId,
        status: reservation.status,
      },
      data: {
        status: nouveauStatut,
      },
    });

    if (resultat.count === 0) {
      return {
        success: false,
        message:
          "La réservation a été modifiée entre-temps. Actualisez la page.",
      };
    }

    // 7. Actualiser la page des réservations
    revalidatePath("/admin/reservations");

    return {
      success: true,
      message: "Le statut de la réservation a été mis à jour.",
    };
  } catch (error) {
    console.error(
      "Erreur lors de la modification du statut de la réservation :",
      error,
    );

    return {
      success: false,
      message: "Une erreur est survenue lors de la modification.",
    };
  }
}
