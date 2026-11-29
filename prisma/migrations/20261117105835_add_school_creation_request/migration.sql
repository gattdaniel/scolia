-- CreateEnum
CREATE TYPE "SchoolCreationRequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateTable
CREATE TABLE "SchoolCreationRequest" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "type" TEXT,
    "language" TEXT,
    "status" "SchoolCreationRequestStatus" NOT NULL DEFAULT 'PENDING',
    "requestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "requestedById" TEXT NOT NULL,
    "reviewedAt" TIMESTAMP(3),
    "reviewedById" TEXT,
    "reviewNote" TEXT,
    "schoolId" INTEGER,

    CONSTRAINT "SchoolCreationRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "SchoolCreationRequest_schoolId_key" ON "SchoolCreationRequest"("schoolId");

-- CreateIndex
CREATE INDEX "SchoolCreationRequest_status_requestedAt_idx" ON "SchoolCreationRequest"("status", "requestedAt");

-- CreateIndex
CREATE INDEX "SchoolCreationRequest_city_name_idx" ON "SchoolCreationRequest"("city", "name");

-- AddForeignKey
ALTER TABLE "SchoolCreationRequest" ADD CONSTRAINT "SchoolCreationRequest_requestedById_fkey" FOREIGN KEY ("requestedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolCreationRequest" ADD CONSTRAINT "SchoolCreationRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SchoolCreationRequest" ADD CONSTRAINT "SchoolCreationRequest_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
