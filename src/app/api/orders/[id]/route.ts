import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireUserApi } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-utils";
import {
  getOrderByIdForActor,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { updateOrderStatusSchema } from "@/lib/validations/order.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const user = await requireUserApi();
    const { id } = await context.params;
    const order = await getOrderByIdForActor(id, user.id, user.role);
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const user = await requireUserApi();
    const { id } = await context.params;
    const jsonResult = await parseJsonBody(request);
    if (!jsonResult.ok) return jsonResult.response;

    const body = jsonResult.data as Record<string, unknown>;
    const parsed = updateOrderStatusSchema.safeParse({
      orderId: id,
      nextStatus: body?.nextStatus ?? body?.status,
      reason: body?.reason,
    });

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          fieldErrors: formatZodFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const updated = await transitionOrderStatus({
      orderId: id,
      nextStatus: parsed.data.nextStatus,
      actorId: user.id,
      actorRole: user.role,
      reason: parsed.data.reason,
    });

    revalidateTag("products", "max");
    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);

    return NextResponse.json({ order: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
