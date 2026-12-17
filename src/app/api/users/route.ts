import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getRequestUser } from "@/lib/auth";
import { errorResponse, handleCorsOptions, jsonResponse } from "@/lib/cors";

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

export async function GET(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) {
      return errorResponse("Debes iniciar sesión.", 401, request);
    }
    if (user.role !== Role.ADMIN) {
      return errorResponse(
        "Solo los administradores pueden listar usuarios.",
        403,
        request
      );
    }

    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
      orderBy: { createdAt: "asc" },
    });

    return jsonResponse({ users }, 200, request);
  } catch (error) {
    console.error("Error en GET /api/users:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}
