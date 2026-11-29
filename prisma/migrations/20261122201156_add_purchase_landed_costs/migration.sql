-- AlterTable
ALTER TABLE "SupplyPurchaseItem" ADD COLUMN     "allocatedOtherCosts" DECIMAL(12,4),
ADD COLUMN     "allocatedTransportCost" DECIMAL(12,4),
ADD COLUMN     "unitLandedCost" DECIMAL(12,4);
