import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { canManageClients, getRequestUser } from "@/lib/auth";
import { errorResponse, handleCorsOptions, jsonResponse } from "@/lib/cors";
import { clientSchema, formatZodErrors } from "@/lib/validations";

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

export async function GET(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) {
      return errorResponse("Debes iniciar sesión para ver los clientes.", 401, request);
    }

    const nombre = request.nextUrl.searchParams.get("nombre")?.trim() ?? "";

    const clients = await prisma.client.findMany({
      where: nombre
        ? {
            nombre: {
              contains: nombre,
              mode: "insensitive",
            },
          }
        : undefined,
      orderBy: { createdAt: "desc" },
    });

    return jsonResponse({ clients }, 200, request);
  } catch (error) {
    console.error("Error en GET /api/clients:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getRequestUser(request);
    if (!user) {
      return errorResponse("Debes iniciar sesión.", 401, request);
    }
    if (!canManageClients(user.role)) {
      return errorResponse(
        "Solo los usuarios con rol ADMIN o MANAGER pueden registrar clientes.",
        403,
        request
      );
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

    const existing = await prisma.client.findUnique({
      where: { correo: parsed.data.correo },
    });
    if (existing) {
      return errorResponse(
        "Ya existe un cliente registrado con ese correo.",
        409,
        request,
        { correo: ["Este correo ya está registrado."] }
      );
    }

    const client = await prisma.client.create({
      data: parsed.data,
    });

    return jsonResponse({ client }, 201, request);
  } catch (error) {
    console.error("Error en POST /api/clients:", error);
    return errorResponse("Error interno del servidor.", 500, request);
  }
}
