import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth-helpers";
import { getProductById } from "@/lib/services/product.service";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export default async function AdminEditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireAdmin(`/admin/products/${id}/edit`);

  const product = await getProductById(id, { includeInactive: true });
  if (!product) {
    notFound();
  }

  return <ProductFormClient product={product} />;
}
