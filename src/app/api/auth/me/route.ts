import { NextRequest } from "next/server";
import { getRequestUser } from "@/lib/auth";
import { errorResponse, handleCorsOptions, jsonResponse } from "@/lib/cors";

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

export async function GET(request: NextRequest) {
  const user = await getRequestUser(request);
  if (!user) {
    return errorResponse("No autorizado.", 401, request);
  }
  return jsonResponse({ user }, 200, request);
}
