-- CreateEnum
CREATE TYPE "Result" AS ENUM ('Draw', 'PlayerA', 'PlayerB');

-- CreateEnum
CREATE TYPE "Move" AS ENUM ('ROCK', 'PAPER', 'SCISSORS');

-- CreateTable
CREATE TABLE "GameResult" (
    "gameId" TEXT NOT NULL,
    "time" TIMESTAMP(3) NOT NULL,
    "playerAMove" "Move" NOT NULL,
    "playerBMove" "Move" NOT NULL,
    "result" "Result" NOT NULL,
    "playerAName" TEXT NOT NULL,
    "playerBName" TEXT NOT NULL,

    CONSTRAINT "GameResult_pkey" PRIMARY KEY ("gameId")
);

-- CreateTable
CREATE TABLE "Player" (
    "name" TEXT NOT NULL,
    "wins" INTEGER NOT NULL,
    "losses" INTEGER NOT NULL,
    "draws" INTEGER NOT NULL,

    CONSTRAINT "Player_pkey" PRIMARY KEY ("name")
);

-- CreateIndex
CREATE UNIQUE INDEX "Player_name_key" ON "Player"("name");

-- AddForeignKey
ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_playerAName_fkey" FOREIGN KEY ("playerAName") REFERENCES "Player"("name") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_playerBName_fkey" FOREIGN KEY ("playerBName") REFERENCES "Player"("name") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Add CHECK constraint to ensure playerA and playerB cannot be the same
ALTER TABLE "GameResult" ADD CONSTRAINT "GameResult_players_must_differ" 
CHECK ("playerAName" <> "playerBName");