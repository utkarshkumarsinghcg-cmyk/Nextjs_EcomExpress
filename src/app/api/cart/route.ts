import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-utils";
import { getUserCart, saveUserCart } from "@/lib/services/cart.service";
import { cartPutSchema } from "@/lib/validations/cart.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";

export async function GET() {
  try {
    const user = await requireUserApi();
    const items = await getUserCart(user.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const user = await requireUserApi();
    const jsonResult = await parseJsonBody(request);
    if (!jsonResult.ok) return jsonResult.response;

    const parsed = cartPutSchema.safeParse(jsonResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          fieldErrors: formatZodFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const items = await saveUserCart(
      user.id,
      parsed.data.items,
      parsed.data.mode
    );
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
