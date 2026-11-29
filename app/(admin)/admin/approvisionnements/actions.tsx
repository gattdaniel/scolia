"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type PurchaseData = {
  supplierName: string;
  purchaseDate: string;
  transportCost: number;
  otherCosts: number;
  items: {
    productId: number;
    quantity: number;
    unitPurchasePrice: number;
  }[];
};

// Répartit les frais proportionnellement à la valeur d'achat.
// Les montants sont exprimés en unités de 0,0001 FCFA.
function allocateCosts(
  totalCost: number,
  lineValues: number[],
  totalValue: number,
): number[] {
  const totalUnits = Math.round(totalCost * 10000);

  let allocatedUnits = 0;

  return lineValues.map((lineValue, index) => {
    // La dernière ligne récupère le reliquat.
    if (index === lineValues.length - 1) {
      return totalUnits - allocatedUnits;
    }

    const allocation = Math.floor((totalUnits * lineValue) / totalValue);

    allocatedUnits += allocation;

    return allocation;
  });
}

export async function createPurchase(data: PurchaseData) {
  // Vérification de la session.
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return {
      success: false,
      message: "Vous devez être connecté pour effectuer cette opération.",
    };
  }

  // Vérification des droits administrateur.
  const utilisateur = await prisma.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      isActive: true,
      isPlatformAdmin: true,
    },
  });

  if (!utilisateur || !utilisateur.isActive || !utilisateur.isPlatformAdmin) {
    return {
      success: false,
      message: "Vous n'êtes pas autorisé à effectuer cette opération.",
    };
  }

  // Vérification du fournisseur.
  if (
    !data ||
    typeof data.supplierName !== "string" ||
    !data.supplierName.trim() ||
    data.supplierName.trim().length > 100
  ) {
    return {
      success: false,
      message: "Le nom du fournisseur est invalide.",
    };
  }

  // Vérification de la date.
  if (
    typeof data.purchaseDate !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data.purchaseDate)
  ) {
    return {
      success: false,
      message: "La date de l'achat est invalide.",
    };
  }

  const purchaseDate = new Date(`${data.purchaseDate}T12:00:00`);

  if (
    Number.isNaN(purchaseDate.getTime()) ||
    purchaseDate.toISOString().slice(0, 10) !== data.purchaseDate
  ) {
    return {
      success: false,
      message: "La date de l'achat est invalide.",
    };
  }

  // Vérification des produits.
  if (
    !Array.isArray(data.items) ||
    data.items.length === 0 ||
    data.items.length > 100
  ) {
    return {
      success: false,
      message: "Un approvisionnement doit contenir au moins un produit.",
    };
  }

  // Vérification des frais.
  if (
    !Number.isFinite(data.transportCost) ||
    data.transportCost < 0 ||
    !Number.isFinite(data.otherCosts) ||
    data.otherCosts < 0
  ) {
    return {
      success: false,
      message: "Les frais supplémentaires sont invalides.",
    };
  }

  const lignesInvalides = data.items.some(
    (item) =>
      !Number.isInteger(item.productId) ||
      item.productId <= 0 ||
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0 ||
      !Number.isFinite(item.unitPurchasePrice) ||
      item.unitPurchasePrice <= 0,
  );

  if (lignesInvalides) {
    return {
      success: false,
      message: "Vérifiez les produits, les quantités et les prix.",
    };
  }

  try {
    // Vérifier que tous les produits existent et sont actifs.
    const productIds = [...new Set(data.items.map((item) => item.productId))];

    const produits = await prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
        isActive: true,
      },
      select: {
        id: true,
      },
    });

    if (produits.length !== productIds.length) {
      return {
        success: false,
        message: "Un ou plusieurs produits sont introuvables ou désactivés.",
      };
    }

    // Calculer la valeur d'achat de chaque ligne.
    const lineValues = data.items.map(
      (item) => item.quantity * item.unitPurchasePrice,
    );

    const totalValue = lineValues.reduce((total, value) => total + value, 0);

    if (!Number.isFinite(totalValue) || totalValue <= 0) {
      return {
        success: false,
        message: "La valeur totale des produits est invalide.",
      };
    }

    // Répartir les frais de transport et les autres frais.
    const transportAllocations = allocateCosts(
      data.transportCost,
      lineValues,
      totalValue,
    );

    const otherCostAllocations = allocateCosts(
      data.otherCosts,
      lineValues,
      totalValue,
    );

    // Calculer le coût de revient de chaque produit.
    const lignesAEnregistrer = data.items.map((item, index) => {
      const allocatedTransportCost = transportAllocations[index] / 10000;
      const allocatedOtherCosts = otherCostAllocations[index] / 10000;

      const allocatedTotalUnits =
        transportAllocations[index] + otherCostAllocations[index];

      const unitLandedCost =
        Math.round(
          item.unitPurchasePrice * 10000 + allocatedTotalUnits / item.quantity,
        ) / 10000;

      return {
        productId: item.productId,
        quantity: item.quantity,
        unitPurchasePrice: item.unitPurchasePrice,
        allocatedTransportCost,
        allocatedOtherCosts,
        unitLandedCost,
      };
    });

    // Enregistrer directement l'approvisionnement comme terminé.
    await prisma.supplyPurchase.create({
      data: {
        supplierName: data.supplierName.trim(),
        purchaseDate,
        transportCost: data.transportCost,
        otherCosts: data.otherCosts,
        status: "COMPLETED",
        items: {
          create: lignesAEnregistrer,
        },
      },
    });

    revalidatePath("/admin/approvisionnements");
    revalidatePath("/admin/produits");

    return {
      success: true,
      message: "L'approvisionnement a été enregistré avec succès.",
    };
  } catch (error) {
    console.error(
      "Erreur création approvisionnement :",
      error instanceof Error ? error.message : error,
    );

    return {
      success: false,
      message: "Une erreur est survenue lors de l'enregistrement.",
    };
  }
}
