import { allowedAuthRequest } from "@/services/authRequest.mjs";
import { getServerAuth } from "@/lib/auth/server";
const handle =
  (method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH") =>
  async (
    request: Request,
    context: { params: Promise<{ path: string[] }> },
  ) => {
    if (!allowedAuthRequest(request)) return Response.json(
      { message: "Invalid request origin." },
      { status: 403, headers: { "Cache-Control": "no-store" } },
    );
    try {
      const response = await getServerAuth().handler()[method](request, context);
      response.headers.set('Cache-Control', 'no-store');
      return response;
    } catch {
      return Response.json(
        { message: "Sign-in service is not configured or is unavailable." },
        { status: 503, headers: { "Cache-Control": "no-store" } },
      );
    }
  };
export const GET = handle("GET");
export const POST = handle("POST");
export const PUT = handle("PUT");
export const DELETE = handle("DELETE");
export const PATCH = handle("PATCH");
