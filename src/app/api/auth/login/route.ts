import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { signAuthToken } from "@/lib/auth";
import { errorResponse, handleCorsOptions, jsonResponse } from "@/lib/cors";
import { formatZodErrors, loginSchema } from "@/lib/validations";

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Cuerpo JSON inválido.", 400, request);
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        "Datos de inicio de sesión inválidos.",
        400,
        request,
        formatZodErrors(parsed.error)
      );
    }

    const { email, password } = parsed.data;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user) {
      return errorResponse("Correo o contraseña incorrectos.", 401, request);
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      return errorResponse("Correo o contraseña incorrectos.", 401, request);
    }

    const authUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    const token = await signAuthToken(authUser);

    return jsonResponse({ token, user: authUser }, 200, request);
  } catch (error) {
    console.error("Error en POST /api/auth/login:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}
