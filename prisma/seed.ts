import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const adminPasswordHash = await bcrypt.hash("Admin123!", 10);
  const userPasswordHash = await bcrypt.hash("User123!", 10);

  await prisma.user.upsert({
    where: { email: "admin@clientes.com" },
    update: {},
    create: {
      name: "Administrador",
      email: "admin@clientes.com",
      passwordHash: adminPasswordHash,
      role: Role.ADMIN,
    },
  });

  await prisma.user.upsert({
    where: { email: "usuario@clientes.com" },
    update: {},
    create: {
      name: "Usuario Consulta",
      email: "usuario@clientes.com",
      passwordHash: userPasswordHash,
      role: Role.USER,
    },
  });

  const sampleClients = [
    { nombre: "María González", correo: "maria.gonzalez@ejemplo.com", celular: "+525512345678" },
    { nombre: "Carlos Ramírez", correo: "carlos.ramirez@ejemplo.com", celular: "+525587654321" },
    { nombre: "Ana Sofía López", correo: "ana.lopez@ejemplo.com", celular: "5543219876" },
  ];

  for (const client of sampleClients) {
    await prisma.client.upsert({
      where: { correo: client.correo },
      update: {},
      create: client,
    });
  }

  console.log("Seed completado: admin@clientes.com / Admin123! y usuario@clientes.com / User123!");
}

main()
  .catch((error) => {
    console.error("Error ejecutando seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
