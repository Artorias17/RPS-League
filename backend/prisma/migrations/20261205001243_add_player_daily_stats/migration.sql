-- CreateTable
CREATE TABLE "PlayerDailyStats" (
    "playerName" TEXT NOT NULL,
    "day" DATE NOT NULL,
    "wins" INTEGER NOT NULL,
    "losses" INTEGER NOT NULL,
    "draws" INTEGER NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "PlayerDailyStats_pkey" PRIMARY KEY ("playerName","day")
);

-- CreateIndex
CREATE INDEX "PlayerDailyStats_day_idx" ON "PlayerDailyStats"("day");

-- CreateIndex
CREATE INDEX "GameResult_time_idx" ON "GameResult"("time");

-- AddForeignKey
ALTER TABLE "PlayerDailyStats" ADD CONSTRAINT "PlayerDailyStats_playerName_fkey" FOREIGN KEY ("playerName") REFERENCES "Player"("name") ON DELETE RESTRICT ON UPDATE CASCADE;

