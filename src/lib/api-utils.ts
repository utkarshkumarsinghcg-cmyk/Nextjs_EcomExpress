import { NextResponse } from "next/server";
import { AuthError } from "@/lib/auth-helpers";
import { ServiceError } from "@/lib/services/errors";

export async function parseJsonBody(
  request: Request
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  try {
    const data = await request.json();
    return { ok: true, data };
  } catch {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Malformed JSON request body." },
        { status: 400 }
      ),
    };
  }
}

export function handleApiError(error: unknown): NextResponse {
  if (error instanceof AuthError) {
    return NextResponse.json({ error: error.message }, { status: error.statusCode });
  }
  if (error instanceof ServiceError) {
    return NextResponse.json(
      {
        error: error.message,
        ...(error.fieldErrors ? { fieldErrors: error.fieldErrors } : {}),
      },
      { status: error.statusCode }
    );
  }
  return NextResponse.json(
    { error: "An unexpected server error occurred." },
    { status: 500 }
  );
}
