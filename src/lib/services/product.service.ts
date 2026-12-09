import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import { ServiceError } from "@/lib/services/errors";
import type { ProductDTO } from "@/types";
import type { ProductApiInput } from "@/lib/validations/product.schema";

export interface ProductListQuery {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export interface ProductListResult {
  products: ProductDTO[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function serializeProduct(
  doc: IProduct | Record<string, unknown>
): ProductDTO {
  const raw = doc as unknown as Record<string, unknown>;
  return {
    _id: String(raw._id),
    name: String(raw.name ?? ""),
    description: String(raw.description ?? ""),
    price: Number(raw.price ?? 0),
    stock: Number(raw.stock ?? 0),
    category: String(raw.category ?? ""),
    subCategory: String(raw.subCategory ?? ""),
    brand: String(raw.brand ?? ""),
    images: Array.isArray(raw.images) ? raw.images.map(String) : [],
    variants: Array.isArray(raw.variants)
      ? raw.variants.map(String)
      : ["Standard"],
    rating: Number(raw.rating ?? 0),
    numReviews: Number(raw.numReviews ?? 0),
    isActive: Boolean(raw.isActive ?? true),
    isFeatured: Boolean(raw.isFeatured ?? false),
    createdAt: raw.createdAt
      ? new Date(String(raw.createdAt)).toISOString()
      : new Date().toISOString(),
    updatedAt: raw.updatedAt
      ? new Date(String(raw.updatedAt)).toISOString()
      : new Date().toISOString(),
  };
}

export async function listProducts(
  query: ProductListQuery = {}
): Promise<ProductListResult> {
  await connectToDatabase();

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (!query.includeInactive) filter.isActive = true;
  if (query.category?.trim()) filter.category = query.category.trim().toLowerCase();
  if (query.subCategory?.trim()) {
    filter.subCategory = query.subCategory.trim().toLowerCase();
  }
  if (query.brand?.trim()) {
    filter.brand = new RegExp(`^${escapeRegex(query.brand.trim())}$`, "i");
  }

  const priceFilter: Record<string, number> = {};
  if (typeof query.minPrice === "number" && !Number.isNaN(query.minPrice) && query.minPrice >= 0) {
    priceFilter.$gte = query.minPrice;
  }
  if (typeof query.maxPrice === "number" && !Number.isNaN(query.maxPrice) && query.maxPrice > 0) {
    priceFilter.$lte = query.maxPrice;
  }
  if (Object.keys(priceFilter).length > 0) filter.price = priceFilter;

  if (query.search?.trim()) {
    const searchRegex = new RegExp(escapeRegex(query.search.trim()), "i");
    filter.$or = [
      { name: searchRegex },
      { description: searchRegex },
      { brand: searchRegex },
      { category: searchRegex },
      { subCategory: searchRegex },
    ];
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    price_asc: { price: 1, createdAt: -1 },
    price_desc: { price: -1, createdAt: -1 },
    rating: { rating: -1, numReviews: -1, createdAt: -1 },
  };
  const sortOrder = sortMap[query.sort ?? ""] ?? { createdAt: -1 };

  const [docs, total] = await Promise.all([
    Product.find(filter).sort(sortOrder).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getFeaturedProducts(limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();

  const featured = await Product.find({ isActive: true, isFeatured: true })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .lean();

  if (featured.length >= limit) {
    return featured.map(serializeProduct);
  }

  const extra = await Product.find({
    isActive: true,
    _id: { $nin: featured.map((d) => d._id) },
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit - featured.length)
    .lean();

  return [...featured, ...extra].map(serializeProduct);
}

export async function getNewArrivals(limit = 8): Promise<ProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
  return docs.map(serializeProduct);
}

export async function getProductFacets(): Promise<{
  brands: string[];
  categories: { category: string; subCategories: string[]; count: number }[];
}> {
  await connectToDatabase();

  const [rawBrands, categoryRows] = await Promise.all([
    Product.distinct("brand", { isActive: true }),
    Product.aggregate<{ _id: string; subCategories: string[]; count: number }>([
      { $match: { isActive: true } },
      {
        $group: {
          _id: "$category",
          subCategories: { $addToSet: "$subCategory" },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  return {
    brands: rawBrands.filter(Boolean).sort((a, b) => a.localeCompare(b)),
    categories: categoryRows.map((row) => ({
      category: row._id,
      subCategories: row.subCategories.filter(Boolean).sort(),
      count: row.count,
    })),
  };
}

export async function getProductById(
  id: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO | null> {
  if (!mongoose.isValidObjectId(id)) return null;
  await connectToDatabase();

  const filter: Record<string, unknown> = { _id: id };
  if (!options.includeInactive) filter.isActive = true;

  const doc = await Product.findOne(filter).lean();
  return doc ? serializeProduct(doc) : null;
}

export async function getRelatedProducts(
  productId: string,
  category: string,
  limit = 4
): Promise<ProductDTO[]> {
  if (!mongoose.isValidObjectId(productId)) return [];
  await connectToDatabase();

  const docs = await Product.find({
    _id: { $ne: new mongoose.Types.ObjectId(productId) },
    category: category.toLowerCase(),
    isActive: true,
  })
    .sort({ rating: -1, createdAt: -1 })
    .limit(limit)
    .lean();

  return docs.map(serializeProduct);
}

export async function getActiveProductIdsForStaticParams(limit = 24): Promise<string[]> {
  try {
    await connectToDatabase();
    const docs = await Product.find({ isActive: true })
      .sort({ isFeatured: -1, createdAt: -1 })
      .limit(limit)
      .select("_id")
      .lean();
    return docs.map((d) => String(d._id));
  } catch {
    return [];
  }
}

export async function getProductsByIds(ids: string[]): Promise<ProductDTO[]> {
  const validIds = ids.filter((id) => mongoose.isValidObjectId(id));
  if (validIds.length === 0) return [];

  await connectToDatabase();
  const docs = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();

  return docs.map(serializeProduct);
}

export async function createProduct(input: ProductApiInput): Promise<ProductDTO> {
  await connectToDatabase();
  const variants = input.variants?.length ? input.variants : ["Standard"];
  const created = await Product.create({ ...input, variants });
  return serializeProduct(created.toObject());
}

export async function updateProduct(
  id: string,
  input: Partial<ProductApiInput>
): Promise<ProductDTO> {
  if (!mongoose.isValidObjectId(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }
  await connectToDatabase();

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { returnDocument: "after", runValidators: true }
  ).lean();

  if (!updated) throw new ServiceError("Product not found.", 404);
  return serializeProduct(updated);
}

export async function deleteProduct(
  id: string
): Promise<{ deletedType: "soft" | "hard"; product?: ProductDTO }> {
  if (!mongoose.isValidObjectId(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) throw new ServiceError("Product not found.", 404);

  const hasOrders = await Order.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return {
      deletedType: "soft",
      product: serializeProduct(existing.toObject()),
    };
  }

  await Product.deleteOne({ _id: existing._id });
  return { deletedType: "hard" };
}
