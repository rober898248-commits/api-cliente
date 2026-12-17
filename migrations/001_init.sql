-- Crear tipo enum user_role si no existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE "user_role" AS ENUM ('ADMIN', 'USER');
    END IF;
END $$;

-- Tabla de usuarios
CREATE TABLE IF NOT EXISTS "users" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "role" "user_role" NOT NULL DEFAULT 'USER',
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_users" PRIMARY KEY ("id")
);

-- Tabla de clientes
CREATE TABLE IF NOT EXISTS "clients" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "pk_clients" PRIMARY KEY ("id")
);

-- Índices y restricciones únicas
CREATE UNIQUE INDEX IF NOT EXISTS "uq_users_email" ON "users"("email");
CREATE UNIQUE INDEX IF NOT EXISTS "uq_clients_email" ON "clients"("email");
CREATE INDEX IF NOT EXISTS "idx_clients_name" ON "clients"("name");
