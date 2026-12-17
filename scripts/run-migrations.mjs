import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const migrationsDir = path.resolve(process.cwd(), "migrations");

/**
 * Splits a SQL file into individual statements while respecting $$ dollar-quoted blocks.
 */
function splitSqlStatements(sql) {
  const statements = [];
  let current = "";
  let inDollarQuote = false;

  for (let i = 0; i < sql.length; i++) {
    if (sql[i] === "$" && sql[i + 1] === "$") {
      inDollarQuote = !inDollarQuote;
      current += "$$";
      i++;
      continue;
    }

    if (sql[i] === ";" && !inDollarQuote) {
      const trimmed = current.trim();
      if (trimmed.length > 0) {
        statements.push(trimmed);
      }
      current = "";
      continue;
    }

    current += sql[i];
  }

  const trailing = current.trim();
  if (trailing.length > 0) {
    statements.push(trailing);
  }

  return statements;
}

async function runMigrations() {
  if (!fs.existsSync(migrationsDir)) {
    console.log("No existe la carpeta migrations/. Omitiendo migraciones.");
    return;
  }

  await prisma.$executeRawUnsafe(`
    CREATE TABLE IF NOT EXISTS "schema_migrations" (
      "id" SERIAL NOT NULL,
      "filename" TEXT NOT NULL,
      "applied_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT "pk_schema_migrations" PRIMARY KEY ("id"),
      CONSTRAINT "uq_schema_migrations_filename" UNIQUE ("filename")
    );
  `);

  const appliedRows = await prisma.$queryRawUnsafe(
    `SELECT "filename" FROM "schema_migrations";`
  );
  const applied = new Set(appliedRows.map((row) => row.filename));

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort((a, b) => a.localeCompare(b));

  for (const file of files) {
    if (applied.has(file)) {
      console.log(`✓ Migración ya aplicada: ${file}`);
      continue;
    }

    const filePath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(filePath, "utf8");
    const statements = splitSqlStatements(sql);

    console.log(`→ Aplicando migración: ${file}...`);
    for (const statement of statements) {
      await prisma.$executeRawUnsafe(statement);
    }

    await prisma.$executeRawUnsafe(
      `INSERT INTO "schema_migrations" ("filename") VALUES ($1);`,
      file
    );
    console.log(`✓ Migración aplicada: ${file}`);
  }

  console.log("Todas las migraciones están al día.");
}

runMigrations()
  .catch((error) => {
    console.error("Error ejecutando migraciones SQL:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
