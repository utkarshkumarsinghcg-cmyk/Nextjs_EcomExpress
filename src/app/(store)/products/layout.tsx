import { Suspense, type ReactNode } from "react";
import { getProductFacets } from "@/lib/services/product.service";
import { CollapsibleFilterDrawer } from "@/components/store/CollapsibleFilterDrawer";
import { ProductsSidebar } from "@/components/store/ProductsSidebar";

export default async function ProductsLayout({
  children,
}: {
  children: ReactNode;
}) {
  let brands: string[] = [];
  try {
    const facets = await getProductFacets();
    brands = facets.brands;
  } catch {
    brands = [];
  }

  return (
    <div className="mx-auto w-full max-w-[1480px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[330px_1fr] lg:gap-10">
        <CollapsibleFilterDrawer title="Catalog Filters">
          <Suspense
            fallback={
              <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white p-6" />
            }
          >
            <ProductsSidebar brands={brands} />
          </Suspense>
        </CollapsibleFilterDrawer>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
