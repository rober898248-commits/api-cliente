import { NextRequest } from "next/server";
import { handleCorsOptions, jsonResponse } from "@/lib/cors";

export async function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

export async function GET(request: NextRequest) {
  return jsonResponse({ ok: true, service: "clientes-api" }, 200, request);
}
