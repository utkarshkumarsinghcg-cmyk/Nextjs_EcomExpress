import { NextRequest, NextResponse } from "next/server";
import { requireUserApi } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import {
  listAllOrdersForAdmin,
  listOrdersForUser,
} from "@/lib/services/order.service";

export async function GET(request: NextRequest) {
  try {
    const user = await requireUserApi();
    const sp = request.nextUrl.searchParams;

    if (user.role === "ADMIN") {
      const result = await listAllOrdersForAdmin({
        status: sp.get("status") ?? undefined,
        search: sp.get("search") ?? undefined,
        page: sp.get("page") ? Number(sp.get("page")) : 1,
        limit: sp.get("limit") ? Number(sp.get("limit")) : 20,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const orders = await listOrdersForUser(
      user.id,
      sp.get("filter") ?? undefined
    );
    return NextResponse.json({ orders, total: orders.length }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
