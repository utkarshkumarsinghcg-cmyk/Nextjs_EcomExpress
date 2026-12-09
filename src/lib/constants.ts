export interface CategoryMeta {
  slug: string;
  name: string;
  description: string;
  subCategories: {
    slug: string;
    name: string;
  }[];
}

export const STORE_CATEGORIES: CategoryMeta[] = [
  {
    slug: "electronics",
    name: "Electronics",
    description: "Smartphones, wireless audio, and laptops.",
    subCategories: [
      { slug: "mobile", name: "Mobile" },
      { slug: "audio", name: "Audio" },
      { slug: "laptops", name: "Laptops" },
    ],
  },
  {
    slug: "fashion",
    name: "Fashion",
    description: "Footwear, apparel, and everyday accessories.",
    subCategories: [
      { slug: "footwear", name: "Footwear" },
      { slug: "apparel", name: "Apparel" },
      { slug: "accessories", name: "Accessories" },
    ],
  },
  {
    slug: "home-living",
    name: "Home & Living",
    description: "Lighting and kitchen essentials.",
    subCategories: [
      { slug: "lighting", name: "Lighting" },
      { slug: "kitchen", name: "Kitchen" },
    ],
  },
  {
    slug: "sports-outdoors",
    name: "Sports & Outdoors",
    description: "Fitness and workout gear.",
    subCategories: [{ slug: "fitness", name: "Fitness" }],
  },
];

export const FREE_SHIPPING_THRESHOLD = 500;
export const FLAT_SHIPPING_FEE = 40;

export function calculateShippingFee(subtotal: number): number {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return FLAT_SHIPPING_FEE;
}

export function formatPrice(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatCategoryLabel(slug: string): string {
  for (const category of STORE_CATEGORIES) {
    if (category.slug === slug) return category.name;
    const sub = category.subCategories.find((s) => s.slug === slug);
    if (sub) return sub.name;
  }

  return slug
    .split("-")
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}
