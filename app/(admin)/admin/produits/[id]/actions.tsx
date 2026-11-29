"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

type SupplierPriceData = {
  productId: number;
  supplierName: string;
  purchasePrice: number;
  quantity: number;
};

export async function createSupplierPrice(data: SupplierPriceData) {
  // 1. Vérifier la session
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    return {
      success: false,
      message: "Vous devez être connecté.",
    };
  }

  // 2. Vérifier les droits administrateur
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      isActive: true,
      isPlatformAdmin: true,
    },
  });

  if (!user || !user.isActive || !user.isPlatformAdmin) {
    return {
      success: false,
      message: "Vous n'êtes pas autorisé à effectuer cette action.",
    };
  }

  // 3. Vérifier les données
  if (!Number.isInteger(data.productId) || data.productId <= 0) {
    return {
      success: false,
      message: "Identifiant de produit invalide.",
    };
  }

  const supplierName =
    typeof data.supplierName === "string"
      ? data.supplierName.trim()
      : "";

  if (!supplierName || supplierName.length > 100) {
    return {
      success: false,
      message: "Le nom du fournisseur est obligatoire (100 caractères maximum).",
    };
  }

  if (
    typeof data.purchasePrice !== "number" ||
    !Number.isFinite(data.purchasePrice) ||
    data.purchasePrice <= 0 ||
    data.purchasePrice > 9999999999.99
  ) {
    return {
      success: false,
      message: "Le prix unitaire doit être supérieur à zéro.",
    };
  }

  if (
    !Number.isInteger(data.quantity) ||
    data.quantity <= 0
  ) {
    return {
      success: false,
      message: "La quantité doit être un entier supérieur à zéro.",
    };
  }

  try {
    // 4. Vérifier que le produit existe
    const product = await prisma.product.findUnique({
      where: { id: data.productId },
      select: { id: true },
    });

    if (!product) {
      return {
        success: false,
        message: "Le produit sélectionné est introuvable.",
      };
    }

    // 5. Enregistrer le prix fournisseur
    await prisma.productPurchasePrice.create({
      data: {
        productId: data.productId,
        supplierName,
        purchasePrice: data.purchasePrice,
        quantity: data.quantity,
      },
    });

    // 6. Actualiser les pages concernées
    revalidatePath(`/admin/produits/${data.productId}`);
    revalidatePath("/admin/produits");

    return {
      success: true,
      message: "Prix fournisseur enregistré avec succès.",
    };
  } catch (error) {
    console.error("Erreur enregistrement prix fournisseur :", error);

    return {
      success: false,
      message: "Impossible d'enregistrer ce prix fournisseur.",
    };
  }
}