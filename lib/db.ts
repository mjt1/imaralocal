import { PrismaClient } from "@prisma/client";

/**
 * Singleton PrismaClient.
 *
 * In development Next.js hot-reloads modules, which would otherwise spawn a new
 * PrismaClient (and a new connection pool) on every reload and exhaust the DB's
 * connection limit. We stash the client on `globalThis` so it survives reloads.
 * In production a fresh client is created once per server instance.
 */

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
