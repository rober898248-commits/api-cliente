-- Agregar valor MANAGER al enum user_role
ALTER TYPE "user_role" ADD VALUE IF NOT EXISTS 'MANAGER';
