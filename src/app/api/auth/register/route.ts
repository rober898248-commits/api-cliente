import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { signAuthToken } from "@/lib/auth";
import { errorResponse, handleCorsOptions, jsonResponse } from "@/lib/cors";
import { formatZodErrors, registerSchema } from "@/lib/validations";

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Cuerpo JSON inválido.", 400, request);
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        "Datos de registro inválidos.",
        400,
        request,
        formatZodErrors(parsed.error)
      );
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return errorResponse("Ya existe una cuenta con ese correo.", 409, request);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: Role.USER,
      },
    });

    const authUser = {
      id: created.id,
      name: created.name,
      email: created.email,
      role: created.role,
    };

    const token = await signAuthToken(authUser);
    return jsonResponse({ token, user: authUser }, 201, request);
  } catch (error) {
    console.error("Error en POST /api/auth/register:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}
