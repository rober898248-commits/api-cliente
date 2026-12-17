import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: Promise<PrismaClient> | undefined;
};

async function createPrisma(): Promise<PrismaClient> {
  const log =
    process.env.NODE_ENV === "development" ? (["error", "warn"] as const) : (["error"] as const);

  // En despliegue Amplify Gen 3 se usan las variables AMPLIFY_DATABASE_* y un token temporal.
  // En local se usa DATABASE_URL (por ejemplo conexión desde DBeaver/pg local).
  if (process.env.AMPLIFY_DATABASE_HOST) {
    const { createDatabaseConnector } = await import("@aws-amplifygen3/db-js");
    const { PrismaPg } = await import("@prisma/adapter-pg");
    const pg = await import("pg");

    const db = createDatabaseConnector();
    const pool = new pg.default.Pool(await db.pgConfig());
    const adapter = new PrismaPg(pool);
    return new PrismaClient({ adapter, log: [...log] });
  }

  return new PrismaClient({ log: [...log] });
}

export const prisma = await (globalForPrisma.prisma ??= createPrisma());
