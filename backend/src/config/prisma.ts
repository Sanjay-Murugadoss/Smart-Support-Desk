import { PrismaClient } from "@prisma/client";
import { logger } from "./logger";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log:
      process.env.ENVIRONMENT === "production"
        ? ["error", "warn"]
        : ["query", "error", "warn"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;

prisma
  .$connect()
  .then(() => logger.info("Prisma: connected to PostgreSQL"))
  .catch((err) => logger.error(err, "Prisma: failed to connect to PostgreSQL"));
