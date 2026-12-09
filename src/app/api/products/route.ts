import { NextRequest, NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { requireAdminApi } from "@/lib/auth-helpers";
import { handleApiError, parseJsonBody } from "@/lib/api-utils";
import { createProduct, listProducts } from "@/lib/services/product.service";
import { productApiSchema } from "@/lib/validations/product.schema";
import { formatZodFieldErrors } from "@/lib/validations/helpers";

export async function GET(request: NextRequest) {
  try {
    const sp = request.nextUrl.searchParams;
    const minPriceParam = sp.get("minPrice");
    const maxPriceParam = sp.get("maxPrice");

    const result = await listProducts({
      search: sp.get("search") ?? undefined,
      category: sp.get("category") ?? undefined,
      subCategory: sp.get("subCategory") ?? undefined,
      brand: sp.get("brand") ?? undefined,
      minPrice: minPriceParam ? Number(minPriceParam) : undefined,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : undefined,
      sort: sp.get("sort") ?? undefined,
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdminApi();
    const jsonResult = await parseJsonBody(request);
    if (!jsonResult.ok) return jsonResult.response;

    const parsed = productApiSchema.safeParse(jsonResult.data);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed.",
          fieldErrors: formatZodFieldErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const created = await createProduct(parsed.data);
    revalidateTag("products", "max");
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
