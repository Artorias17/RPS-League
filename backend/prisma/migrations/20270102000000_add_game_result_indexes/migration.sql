-- CreateIndex
CREATE INDEX "GameResult_playerAName_time_idx" ON "GameResult"("playerAName", "time");

-- CreateIndex
CREATE INDEX "GameResult_playerBName_time_idx" ON "GameResult"("playerBName", "time");

-- CreateIndex
CREATE INDEX "GameResult_createdAt_idx" ON "GameResult"("createdAt");
