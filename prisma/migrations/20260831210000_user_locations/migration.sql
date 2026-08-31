-- AlterTable
ALTER TABLE "User" ADD COLUMN "locationGranted" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN "lastLatitude" DOUBLE PRECISION;
ALTER TABLE "User" ADD COLUMN "lastLongitude" DOUBLE PRECISION;
ALTER TABLE "User" ADD COLUMN "lastAccuracyM" DOUBLE PRECISION;
ALTER TABLE "User" ADD COLUMN "lastAltitudeM" DOUBLE PRECISION;
ALTER TABLE "User" ADD COLUMN "lastLocationLabel" TEXT;
ALTER TABLE "User" ADD COLUMN "lastCity" TEXT;
ALTER TABLE "User" ADD COLUMN "lastRegion" TEXT;
ALTER TABLE "User" ADD COLUMN "lastCountryGeo" TEXT;
ALTER TABLE "User" ADD COLUMN "lastLocationAt" TIMESTAMP(3);
ALTER TABLE "User" ADD COLUMN "lastLocationIp" TEXT;

-- CreateTable
CREATE TABLE "UserLocation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracyM" DOUBLE PRECISION,
    "altitudeM" DOUBLE PRECISION,
    "heading" DOUBLE PRECISION,
    "speedMps" DOUBLE PRECISION,
    "label" TEXT,
    "city" TEXT,
    "region" TEXT,
    "country" TEXT,
    "ip" TEXT,
    "userAgent" TEXT,
    "source" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserLocation_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "UserLocation_userId_createdAt_idx" ON "UserLocation"("userId", "createdAt");

ALTER TABLE "UserLocation" ADD CONSTRAINT "UserLocation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
