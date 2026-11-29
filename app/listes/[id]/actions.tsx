"use server";

import { prisma } from "@/lib/prisma";

type ArticleReservation = {
  supplyItemId: number;
  quantity: number;
};

type ReservationInput = {
  listId: number;
  parentName: string;
  parentPhone: string;
  items: ArticleReservation[];
};

type ReservationResult =
  | {
      success: true;
      whatsappUrl: string;
      reservationId: number;
    }
  | {
      success: false;
      message: string;
    };

const NUMERO_WHATSAPP_SCOLIA = "237682581500";

export async function creerReservationWhatsApp(
  input: ReservationInput,
): Promise<ReservationResult> {
  try {
    const listId = Number(input.listId);
    const parentName = input.parentName.trim();
    const parentPhone = input.parentPhone.replace(/\s+/g, "").trim();

    if (!Number.isInteger(listId) || listId <= 0) {
      return {
        success: false,
        message: "Liste de fournitures invalide.",
      };
    }

    if (parentName.length < 2 || parentName.length > 100) {
      return {
        success: false,
        message: "Veuillez renseigner un nom valide.",
      };
    }

    if (!/^\+?[0-9]{8,15}$/.test(parentPhone)) {
      return {
        success: false,
        message: "Veuillez renseigner un numéro de téléphone valide.",
      };
    }

    if (!Array.isArray(input.items) || input.items.length === 0) {
      return {
        success: false,
        message: "Votre composition ne contient aucun produit.",
      };
    }

    if (input.items.length > 100) {
      return {
        success: false,
        message: "Votre composition contient trop d'articles.",
      };
    }

    const articles = input.items.map((item) => ({
      supplyItemId: Number(item.supplyItemId),
      quantity: Number(item.quantity),
    }));

    const identifiants = articles.map((item) => item.supplyItemId);

    if (
      articles.some(
        (item) =>
          !Number.isInteger(item.supplyItemId) ||
          item.supplyItemId <= 0 ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 99,
      ) ||
      new Set(identifiants).size !== identifiants.length
    ) {
      return {
        success: false,
        message: "Les quantités ou les articles sélectionnés sont invalides.",
      };
    }

    const resultat = await prisma.$transaction(async (tx) => {
      const liste = await tx.supplyList.findFirst({
        where: {
          id: listId,
          status: "PUBLISHED",
          school: {
            isActive: true,
          },
        },
        include: {
          school: true,
          schoolClass: true,
          items: {
            where: {
              id: {
                in: identifiants,
              },
            },
            include: {
              product: {
                include: {
                  category: true,
                  purchaseItems: {
                    where: {
                      purchase: {
                        status: "COMPLETED",
                      },
                      unitLandedCost: {
                        not: null,
                      },
                    },
                    orderBy: {
                      purchase: {
                        purchaseDate: "desc",
                      },
                    },
                    take: 1,
                  },
                },
              },
            },
          },
        },
      });

      if (!liste) {
        throw new Error("Cette liste n'est plus disponible.");
      }

      if (liste.items.length !== articles.length) {
        throw new Error(
          "Certains articles ne correspondent plus à cette liste.",
        );
      }

      const parametresCommerciaux = await tx.commercialSettings.findUnique({
        where: {
          id: 1,
        },
      });

      const margeParDefaut = Number(
        parametresCommerciaux?.defaultMarginRate ?? 20,
      );

      const articlesReservation = articles.map((selection) => {
        const fourniture = liste.items.find(
          (item) => item.id === selection.supplyItemId,
        );

        if (!fourniture?.product) {
          throw new Error(
            "Une fourniture sélectionnée n'est pas commercialisée par Scolia.",
          );
        }

        const produit = fourniture.product;

        if (!produit.isActive || !produit.category.isActive) {
          throw new Error(`Le produit ${produit.name} n'est plus disponible.`);
        }

        const dernierAchat = produit.purchaseItems[0];

        if (!dernierAchat?.unitLandedCost) {
          throw new Error(
            `Le prix de ${produit.name} n'est pas encore disponible.`,
          );
        }

        const coutRevient = Number(dernierAchat.unitLandedCost);
        const marge = Number(produit.marginRate ?? margeParDefaut);
        const prixUnitaire = Math.round(coutRevient * (1 + marge / 100));

        if (!Number.isFinite(prixUnitaire) || prixUnitaire <= 0) {
          throw new Error(`Le prix de ${produit.name} est invalide.`);
        }

        return {
          supplyItemId: fourniture.id,
          productId: produit.id,
          productName: produit.name,
          quantity: selection.quantity,
          unitSalePrice: prixUnitaire,
          lineTotal: prixUnitaire * selection.quantity,
        };
      });

      const totalAmount = articlesReservation.reduce(
        (total, article) => total + article.lineTotal,
        0,
      );

      const reservation = await tx.packReservation.create({
        data: {
          supplyListId: liste.id,
          parentName,
          parentPhone,
          totalAmount,
          items: {
            create: articlesReservation.map((article) => ({
              productId: article.productId,
              supplyItemId: article.supplyItemId,
              productName: article.productName,
              quantity: article.quantity,
              unitSalePrice: article.unitSalePrice,
              lineTotal: article.lineTotal,
            })),
          },
        },
      });

      return {
        reservationId: reservation.id,
        schoolName: liste.school.name,
        className: liste.schoolClass.name,
        schoolYear: liste.schoolYear,
        totalAmount,
        articles: articlesReservation,
      };
    });

    const formaterPrix = (prix: number) =>
      new Intl.NumberFormat("fr-FR", {
        maximumFractionDigits: 0,
      }).format(prix);

    const lignesArticles = resultat.articles.map(
      (article) =>
        `- ${article.productName} : ${article.quantity} x ${formaterPrix(
          article.unitSalePrice,
        )} FCFA = ${formaterPrix(article.lineTotal)} FCFA`,
    );

    const message = [
      "Bonjour Scolia, je souhaite réserver des fournitures.",
      "",
      `Réservation N° : ${resultat.reservationId}`,
      `Parent : ${parentName}`,
      `Téléphone : ${parentPhone}`,
      `Établissement : ${resultat.schoolName}`,
      `Classe : ${resultat.className}`,
      `Année scolaire : ${resultat.schoolYear}`,
      "",
      "PRODUITS SÉLECTIONNÉS :",
      ...lignesArticles,
      "",
      `MONTANT ESTIMÉ : ${formaterPrix(resultat.totalAmount)} FCFA`,
      "",
      "Merci de me confirmer la disponibilité et les modalités de retrait.",
    ].join("\n");

    const whatsappUrl =
      `https://wa.me/${NUMERO_WHATSAPP_SCOLIA}` +
      `?text=${encodeURIComponent(message)}`;

    return {
      success: true,
      reservationId: resultat.reservationId,
      whatsappUrl,
    };
  } catch (error) {
    console.error("Erreur réservation Scolia :", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Une erreur est survenue pendant la réservation.",
    };
  }
}
