-- CreateTable
CREATE TABLE "Telemetry" (
    "id" TEXT NOT NULL,
    "device_id" TEXT NOT NULL,
    "space_id" TEXT,
    "occupancy" INTEGER,
    "temperature" DOUBLE PRECISION,
    "humidity" DOUBLE PRECISION,
    "battery" DOUBLE PRECISION,
    "status" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Telemetry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Telemetry_device_id_idx" ON "Telemetry"("device_id");

-- CreateIndex
CREATE INDEX "Telemetry_space_id_idx" ON "Telemetry"("space_id");

-- AddForeignKey
ALTER TABLE "Telemetry" ADD CONSTRAINT "Telemetry_space_id_fkey" FOREIGN KEY ("space_id") REFERENCES "Space"("id") ON DELETE SET NULL ON UPDATE CASCADE;
