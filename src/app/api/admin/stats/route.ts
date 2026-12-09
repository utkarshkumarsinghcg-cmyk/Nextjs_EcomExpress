import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    await requireAdminApi();
    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
