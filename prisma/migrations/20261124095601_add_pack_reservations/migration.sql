-- CreateEnum
CREATE TYPE "PackReservationStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'FULFILLED');

-- AlterTable
ALTER TABLE "SupplyItem" ADD COLUMN     "productId" INTEGER;

-- CreateTable
CREATE TABLE "PackReservation" (
    "id" SERIAL NOT NULL,
    "supplyListId" INTEGER NOT NULL,
    "parentName" TEXT NOT NULL,
    "parentPhone" TEXT NOT NULL,
    "status" "PackReservationStatus" NOT NULL DEFAULT 'PENDING',
    "totalAmount" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PackReservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PackReservationItem" (
    "id" SERIAL NOT NULL,
    "reservationId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "supplyItemId" INTEGER,
    "productName" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitSalePrice" DECIMAL(12,2) NOT NULL,
    "lineTotal" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PackReservationItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PackReservation_supplyListId_status_idx" ON "PackReservation"("supplyListId", "status");

-- CreateIndex
CREATE INDEX "PackReservation_parentPhone_idx" ON "PackReservation"("parentPhone");

-- CreateIndex
CREATE INDEX "PackReservation_createdAt_idx" ON "PackReservation"("createdAt");

-- CreateIndex
CREATE INDEX "PackReservationItem_reservationId_idx" ON "PackReservationItem"("reservationId");

-- CreateIndex
CREATE INDEX "PackReservationItem_productId_idx" ON "PackReservationItem"("productId");

-- CreateIndex
CREATE INDEX "PackReservationItem_supplyItemId_idx" ON "PackReservationItem"("supplyItemId");

-- CreateIndex
CREATE INDEX "SupplyItem_productId_idx" ON "SupplyItem"("productId");

-- AddForeignKey
ALTER TABLE "SupplyItem" ADD CONSTRAINT "SupplyItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackReservation" ADD CONSTRAINT "PackReservation_supplyListId_fkey" FOREIGN KEY ("supplyListId") REFERENCES "SupplyList"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackReservationItem" ADD CONSTRAINT "PackReservationItem_reservationId_fkey" FOREIGN KEY ("reservationId") REFERENCES "PackReservation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackReservationItem" ADD CONSTRAINT "PackReservationItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PackReservationItem" ADD CONSTRAINT "PackReservationItem_supplyItemId_fkey" FOREIGN KEY ("supplyItemId") REFERENCES "SupplyItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
