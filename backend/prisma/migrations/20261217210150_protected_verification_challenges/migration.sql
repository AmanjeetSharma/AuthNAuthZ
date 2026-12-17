/*
  Warnings:

  - Added the required column `updatedAt` to the `VerificationToken` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "VerificationTokenStatus" AS ENUM ('ACTIVE', 'CONSUMED', 'EXPIRED', 'INVALIDATED', 'LOCKED');

-- DropIndex
DROP INDEX "VerificationToken_expiresAt_idx";

-- DropIndex
DROP INDEX "VerificationToken_tokenHash_key";

-- DropIndex
DROP INDEX "VerificationToken_userId_idx";

-- DropIndex
DROP INDEX "VerificationToken_userId_type_idx";

-- AlterTable
ALTER TABLE "VerificationToken" ADD COLUMN     "attempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "consumedAt" TIMESTAMP(3),
ADD COLUMN     "encryptedOtp" TEXT,
ADD COLUMN     "encryptionAuthTag" TEXT,
ADD COLUMN     "encryptionIv" TEXT,
ADD COLUMN     "encryptionKeyVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "hmacKeyVersion" INTEGER NOT NULL DEFAULT 1,
ADD COLUMN     "invalidatedAt" TIMESTAMP(3),
ADD COLUMN     "lockedAt" TIMESTAMP(3),
ADD COLUMN     "maxAttempts" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN     "status" "VerificationTokenStatus" NOT NULL DEFAULT 'ACTIVE',
ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL;

-- CreateIndex
CREATE INDEX "VerificationToken_userId_type_status_idx" ON "VerificationToken"("userId", "type", "status");

-- CreateIndex
CREATE INDEX "VerificationToken_status_expiresAt_idx" ON "VerificationToken"("status", "expiresAt");

-- CreateIndex
CREATE INDEX "email_deliveries_challengeId_idx" ON "email_deliveries"("challengeId");

-- AddForeignKey
ALTER TABLE "email_deliveries" ADD CONSTRAINT "email_deliveries_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "VerificationToken"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Enforce one active challenge per user and type
CREATE UNIQUE INDEX "verification_token_one_active"
ON "VerificationToken" ("userId", "type")
WHERE "status" = 'ACTIVE';


-- Enforce valid attempt counters
ALTER TABLE "VerificationToken"
ADD CONSTRAINT "verification_token_attempts_check"
CHECK (
    "attempts" >= 0
    AND "maxAttempts" > 0
    AND "attempts" <= "maxAttempts"
);


-- Enforce valid cryptographic key versions
ALTER TABLE "VerificationToken"
ADD CONSTRAINT "verification_token_key_version_check"
CHECK (
    "hmacKeyVersion" > 0
    AND "encryptionKeyVersion" > 0
);


-- Ensure encrypted data remains consistent
ALTER TABLE "VerificationToken"
ADD CONSTRAINT "verification_token_encryption_check"
CHECK (
    (
        "encryptedOtp" IS NULL
        AND "encryptionIv" IS NULL
        AND "encryptionAuthTag" IS NULL
    )
    OR
    (
        "encryptedOtp" IS NOT NULL
        AND "encryptionIv" IS NOT NULL
        AND "encryptionAuthTag" IS NOT NULL
    )
);