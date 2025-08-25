import { PrismaClient } from "@prisma/client";

declare global {
  var prisma: PrismaClient | undefined;
}

export const prisma: PrismaClient =
  global.prisma ??
  new PrismaClient({
    log: ["query", "error", "warn"],
    datasourceUrl: process.env.DATABASE_URL,
  });

global.prisma = prisma;

const cleanup = () => {
  prisma.$disconnect().catch((e: unknown) => {
    console.error("Error disconnecting Prisma client:", e);
  });
};

process.on("beforeExit", cleanup);
process.on("SIGINT", cleanup);
process.on("SIGTERM", cleanup);
