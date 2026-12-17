import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageClients, getRequestUser } from "@/lib/auth";
import { errorResponse, handleCorsOptions, jsonResponse } from "@/lib/cors";
import { clientSchema, formatZodErrors } from "@/lib/validations";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

function parseClientId(rawId: string): number | null {
  const parsed = Number(rawId);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    const user = await getRequestUser(request);
    if (!user) {
      return errorResponse("Debes iniciar sesión.", 401, request);
    }

    const { id } = await context.params;
    const clientId = parseClientId(id);
    if (!clientId) {
      return errorResponse("ID de cliente inválido.", 400, request);
    }

    const client = await prisma.client.findUnique({ where: { id: clientId } });
    if (!client) {
      return errorResponse("Cliente no encontrado.", 404, request);
    }

    return jsonResponse({ client }, 200, request);
  } catch (error) {
    console.error("Error en GET /api/clients/[id]:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const user = await getRequestUser(request);
    if (!user) {
      return errorResponse("Debes iniciar sesión.", 401, request);
    }
    if (!canManageClients(user.role)) {
      return errorResponse(
        "Solo los usuarios con rol ADMIN o MANAGER pueden editar clientes.",
        403,
        request
      );
    }

    const { id } = await context.params;
    const clientId = parseClientId(id);
    if (!clientId) {
      return errorResponse("ID de cliente inválido.", 400, request);
    }

    const existingClient = await prisma.client.findUnique({
      where: { id: clientId },
    });
    if (!existingClient) {
      return errorResponse("Cliente no encontrado.", 404, request);
    }

    const body = await request.json().catch(() => null);
    if (!body) {
      return errorResponse("Cuerpo JSON inválido.", 400, request);
    }

    const parsed = clientSchema.safeParse(body);
    if (!parsed.success) {
      return errorResponse(
        "Datos del cliente inválidos.",
        400,
        request,
        formatZodErrors(parsed.error)
      );
    }

    const duplicateEmail = await prisma.client.findFirst({
      where: {
        correo: parsed.data.correo,
        NOT: { id: clientId },
      },
    });
    if (duplicateEmail) {
      return errorResponse(
        "Ya existe otro cliente con ese correo.",
        409,
        request,
        { correo: ["Este correo ya está en uso por otro cliente."] }
      );
    }

    const client = await prisma.client.update({
      where: { id: clientId },
      data: parsed.data,
    });

    return jsonResponse({ client }, 200, request);
  } catch (error) {
    console.error("Error en PUT /api/clients/[id]:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const user = await getRequestUser(request);
    if (!user) {
      return errorResponse("Debes iniciar sesión.", 401, request);
    }
    if (!canManageClients(user.role)) {
      return errorResponse(
        "Solo los usuarios con rol ADMIN o MANAGER pueden eliminar clientes.",
        403,
        request
      );
    }

    const { id } = await context.params;
    const clientId = parseClientId(id);
    if (!clientId) {
      return errorResponse("ID de cliente inválido.", 400, request);
    }

    const existingClient = await prisma.client.findUnique({
      where: { id: clientId },
    });
    if (!existingClient) {
      return errorResponse("Cliente no encontrado.", 404, request);
    }

    await prisma.client.delete({ where: { id: clientId } });

    return jsonResponse({ deleted: true }, 200, request);
  } catch (error) {
    console.error("Error en DELETE /api/clients/[id]:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}
