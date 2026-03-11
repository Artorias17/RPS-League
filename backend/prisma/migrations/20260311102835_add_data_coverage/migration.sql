-- CreateTable
CREATE TABLE "DataCoverage" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "since" TIMESTAMP(3) NOT NULL,
    "cursor" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DataCoverage_pkey" PRIMARY KEY ("id")
);
