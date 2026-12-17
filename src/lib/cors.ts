import { NextRequest, NextResponse } from "next/server";

function getAllowedOrigin(request?: NextRequest): string {
  const configured = process.env.FRONTEND_URL;
  if (!configured) {
    return request?.headers.get("origin") ?? "http://localhost:5173";
  }

  const allowedList = configured.split(",").map((item) => item.trim());
  const requestOrigin = request?.headers.get("origin");
  if (requestOrigin && allowedList.includes(requestOrigin)) {
    return requestOrigin;
  }

  return allowedList[0] ?? "http://localhost:5173";
}

export function getCorsHeaders(request?: NextRequest): Record<string, string> {
  return {
    "Access-Control-Allow-Origin": getAllowedOrigin(request),
    "Access-Control-Allow-Methods": "GET, POST, PUT, PATCH, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Credentials": "true",
  };
}

export function handleCorsOptions(request: NextRequest): NextResponse {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}

export function jsonResponse(
  data: unknown,
  status = 200,
  request?: NextRequest
): NextResponse {
  return NextResponse.json(data, {
    status,
    headers: getCorsHeaders(request),
  });
}

export function errorResponse(
  message: string,
  status = 400,
  request?: NextRequest,
  details?: Record<string, string[]>
): NextResponse {
  return NextResponse.json(
    details ? { error: message, details } : { error: message },
    {
      status,
      headers: getCorsHeaders(request),
    }
  );
}
