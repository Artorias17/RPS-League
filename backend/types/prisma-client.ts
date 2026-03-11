import { PrismaClient } from "../generated/prisma/client";

export type PrismaClientTx = Omit<
  PrismaClient,
  "$connect" | "$disconnect" | "$on" | "$transaction" | "$use" | "$extends"
>;
