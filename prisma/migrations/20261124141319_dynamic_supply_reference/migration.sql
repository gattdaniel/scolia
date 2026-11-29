-- CreateEnum
CREATE TYPE "SchoolLevel" AS ENUM ('MATERNAL', 'PRIMARY', 'SECONDARY');

-- CreateEnum
CREATE TYPE "SupplyAttributeType" AS ENUM ('SELECT', 'NUMBER', 'TEXT');

-- AlterTable
ALTER TABLE "SchoolClass" ADD COLUMN     "level" "SchoolLevel";

-- AlterTable
ALTER TABLE "SupplyItem" ADD COLUMN     "categoryId" TEXT,
ADD COLUMN     "categoryName" TEXT;

-- CreateTable
CREATE TABLE "SupplyCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplyCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyAttribute" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "type" "SupplyAttributeType" NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    "allowCustomValue" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplyAttribute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyAttributeValue" (
    "id" TEXT NOT NULL,
    "attributeId" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SupplyAttributeValue_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyCategoryLevel" (
    "id" TEXT NOT NULL,
    "categoryId" TEXT NOT NULL,
    "level" "SchoolLevel" NOT NULL,

    CONSTRAINT "SupplyCategoryLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyAttributeLevel" (
    "id" TEXT NOT NULL,
    "attributeId" TEXT NOT NULL,
    "level" "SchoolLevel" NOT NULL,

    CONSTRAINT "SupplyAttributeLevel_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyItemAttribute" (
    "id" SERIAL NOT NULL,
    "supplyItemId" INTEGER NOT NULL,
    "attributeId" TEXT NOT NULL,
    "attributeName" TEXT NOT NULL,
    "valueId" TEXT,
    "valueNumber" DECIMAL(12,3),
    "valueLabel" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SupplyItemAttribute_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SupplyCategory_slug_key" ON "SupplyCategory"("slug");

-- CreateIndex
CREATE INDEX "SupplyAttribute_categoryId_isActive_idx" ON "SupplyAttribute"("categoryId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyAttribute_categoryId_slug_key" ON "SupplyAttribute"("categoryId", "slug");

-- CreateIndex
CREATE INDEX "SupplyAttributeValue_attributeId_isActive_idx" ON "SupplyAttributeValue"("attributeId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyAttributeValue_attributeId_slug_key" ON "SupplyAttributeValue"("attributeId", "slug");

-- CreateIndex
CREATE INDEX "SupplyCategoryLevel_level_idx" ON "SupplyCategoryLevel"("level");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyCategoryLevel_categoryId_level_key" ON "SupplyCategoryLevel"("categoryId", "level");

-- CreateIndex
CREATE INDEX "SupplyAttributeLevel_level_idx" ON "SupplyAttributeLevel"("level");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyAttributeLevel_attributeId_level_key" ON "SupplyAttributeLevel"("attributeId", "level");

-- CreateIndex
CREATE INDEX "SupplyItemAttribute_attributeId_idx" ON "SupplyItemAttribute"("attributeId");

-- CreateIndex
CREATE INDEX "SupplyItemAttribute_valueId_idx" ON "SupplyItemAttribute"("valueId");

-- CreateIndex
CREATE UNIQUE INDEX "SupplyItemAttribute_supplyItemId_attributeId_key" ON "SupplyItemAttribute"("supplyItemId", "attributeId");

-- CreateIndex
CREATE INDEX "SchoolClass_level_idx" ON "SchoolClass"("level");

-- CreateIndex
CREATE INDEX "SupplyItem_categoryId_idx" ON "SupplyItem"("categoryId");

-- AddForeignKey
ALTER TABLE "SupplyItem" ADD CONSTRAINT "SupplyItem_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SupplyCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyAttribute" ADD CONSTRAINT "SupplyAttribute_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SupplyCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyAttributeValue" ADD CONSTRAINT "SupplyAttributeValue_attributeId_fkey" FOREIGN KEY ("attributeId") REFERENCES "SupplyAttribute"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyCategoryLevel" ADD CONSTRAINT "SupplyCategoryLevel_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "SupplyCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyAttributeLevel" ADD CONSTRAINT "SupplyAttributeLevel_attributeId_fkey" FOREIGN KEY ("attributeId") REFERENCES "SupplyAttribute"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyItemAttribute" ADD CONSTRAINT "SupplyItemAttribute_supplyItemId_fkey" FOREIGN KEY ("supplyItemId") REFERENCES "SupplyItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyItemAttribute" ADD CONSTRAINT "SupplyItemAttribute_attributeId_fkey" FOREIGN KEY ("attributeId") REFERENCES "SupplyAttribute"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyItemAttribute" ADD CONSTRAINT "SupplyItemAttribute_valueId_fkey" FOREIGN KEY ("valueId") REFERENCES "SupplyAttributeValue"("id") ON DELETE SET NULL ON UPDATE CASCADE;
