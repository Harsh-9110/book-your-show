ALTER TABLE "Event" ADD COLUMN "address" TEXT;
ALTER TABLE "Booking" ADD COLUMN "idempotencyKey" TEXT,
ADD COLUMN "checkedInAt" TIMESTAMPTZ(3),
ADD COLUMN "checkedInBy" TEXT;
CREATE UNIQUE INDEX "Booking_userId_idempotencyKey_key" ON "Booking"("userId", "idempotencyKey");
