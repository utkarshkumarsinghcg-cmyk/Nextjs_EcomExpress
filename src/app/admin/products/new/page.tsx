import { requireAdmin } from "@/lib/auth-helpers";
import { ProductFormClient } from "@/components/admin/ProductFormClient";

export default async function AdminNewProductPage() {
  await requireAdmin("/admin/products/new");
  return <ProductFormClient />;
}
