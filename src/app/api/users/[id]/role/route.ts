import { NextRequest } from "next/server";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getRequestUser } from "@/lib/auth";
import { errorResponse, handleCorsOptions, jsonResponse } from "@/lib/cors";
import { formatZodErrors, updateUserRoleSchema } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const currentUser = await getRequestUser(request);
    if (!currentUser) {
      return errorResponse("Debes iniciar sesión.", 401, request);
    }
    if (currentUser.role !== Role.ADMIN) {
      return errorResponse(
        "Solo los administradores pueden cambiar roles de usuario.",
        403,
        request
      );
    }

    const { id } = await context.params;
    const targetUserId = Number(id);
    if (!Number.isInteger(targetUserId) || targetUserId <= 0) {
      return errorResponse("ID de usuario inválido.", 400, request);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Cuerpo JSON inválido.", 400, request);
    }

    const parsed = updateUserRoleSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        "Datos de rol inválidos.",
        400,
        request,
        formatZodErrors(parsed.error)
      );
    }

    if (targetUserId === currentUser.id && parsed.data.role !== Role.ADMIN) {
      return errorResponse(
        "No puedes quitarte tu propio rol de administrador.",
        400,
        request
      );
    }

    const existingUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });
    if (!existingUser) {
      return errorResponse("Usuario no encontrado.", 404, request);
    }

    const updatedUser = await prisma.user.update({
      where: { id: targetUserId },
      data: { role: parsed.data.role as Role },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    return jsonResponse({ user: updatedUser }, 200, request);
  } catch (error) {
    console.error("Error en PATCH /api/users/[id]/role:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}
