-- CreateEnum
CREATE TYPE "ProductCategory" AS ENUM ('SMALL_NOTEBOOK', 'TP_NOTEBOOK');

-- CreateEnum
CREATE TYPE "PurchaseStatus" AS ENUM ('DRAFT', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "Product" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "category" "ProductCategory" NOT NULL,
    "pages" INTEGER NOT NULL,
    "marginRate" DECIMAL(5,2),
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProductPurchasePrice" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "supplierName" TEXT NOT NULL,
    "purchasePrice" DECIMAL(12,2) NOT NULL,
    "quantity" INTEGER NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductPurchasePrice_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommercialSettings" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "defaultMarginRate" DECIMAL(5,2) NOT NULL DEFAULT 20,
    "preparationCost" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "packagingCost" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommercialSettings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyPurchase" (
    "id" SERIAL NOT NULL,
    "supplierName" TEXT NOT NULL,
    "purchaseDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "transportCost" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "otherCosts" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "status" "PurchaseStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplyPurchase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyPurchaseItem" (
    "id" SERIAL NOT NULL,
    "purchaseId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unitPurchasePrice" DECIMAL(12,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplyPurchaseItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Product_isActive_idx" ON "Product"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Product_category_pages_key" ON "Product"("category", "pages");

-- CreateIndex
CREATE INDEX "ProductPurchasePrice_productId_recordedAt_idx" ON "ProductPurchasePrice"("productId", "recordedAt");

-- CreateIndex
CREATE INDEX "SupplyPurchase_status_purchaseDate_idx" ON "SupplyPurchase"("status", "purchaseDate");

-- CreateIndex
CREATE INDEX "SupplyPurchaseItem_purchaseId_idx" ON "SupplyPurchaseItem"("purchaseId");

-- CreateIndex
CREATE INDEX "SupplyPurchaseItem_productId_idx" ON "SupplyPurchaseItem"("productId");

-- AddForeignKey
ALTER TABLE "ProductPurchasePrice" ADD CONSTRAINT "ProductPurchasePrice_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyPurchaseItem" ADD CONSTRAINT "SupplyPurchaseItem_purchaseId_fkey" FOREIGN KEY ("purchaseId") REFERENCES "SupplyPurchase"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyPurchaseItem" ADD CONSTRAINT "SupplyPurchaseItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
