-- CreateEnum
CREATE TYPE "SchoolStatus" AS ENUM ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED', 'DEMO');

-- AlterTable
ALTER TABLE "School" ADD COLUMN     "reviewedAt" TIMESTAMP(3),
ADD COLUMN     "reviewedById" TEXT,
ADD COLUMN     "status" "SchoolStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
ADD COLUMN     "verificationNote" TEXT;

-- CreateIndex
CREATE INDEX "School_status_idx" ON "School"("status");

-- AddForeignKey
ALTER TABLE "School" ADD CONSTRAINT "School_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
