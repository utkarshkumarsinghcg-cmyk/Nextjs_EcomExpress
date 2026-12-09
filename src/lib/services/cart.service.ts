import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product, type IProduct } from "@/models/Product";
import type { CartItemDTO } from "@/types";

export interface RawCartInputItem {
  productId: string;
  variant?: string;
  quantity: number;
}

// Keeps quantity between 1 and the product's available stock.
function clampQuantity(quantity: number, maxStock: number): number {
  if (quantity < 1) {
    return 1;
  }
  if (quantity > maxStock) {
    return maxStock;
  }
  return quantity;
}

// Finds a product in a list by its string ID.
function findProductById(
  products: Array<IProduct & { _id: unknown }>,
  productId: string
) {
  for (const product of products) {
    if (String(product._id) === productId) {
      return product;
    }
  }
  return null;
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    return [];
  }

  const productIds = [];
  for (const item of cart.items) {
    productIds.push(item.product);
  }

  const activeProducts = await Product.find({
    _id: { $in: productIds },
    isActive: true,
  }).lean();

  const validItems: CartItemDTO[] = [];
  let needsDbCleanup = false;

  for (const cartItem of cart.items) {
    const product = findProductById(
      activeProducts as Array<IProduct & { _id: unknown }>,
      String(cartItem.product)
    );

    if (!product || product.stock <= 0) {
      needsDbCleanup = true;
      continue;
    }

    const safeQuantity = clampQuantity(cartItem.quantity, product.stock);
    if (safeQuantity !== cartItem.quantity) {
      needsDbCleanup = true;
    }

    const primaryImage = product.images[0] || "/images/placeholder-product.svg";
    const defaultVariant = product.variants[0] || "Standard";

    validItems.push({
      productId: String(product._id),
      name: product.name,
      price: product.price,
      image: primaryImage,
      variant: cartItem.variant || defaultVariant,
      quantity: safeQuantity,
      stock: product.stock,
    });
  }

  if (needsDbCleanup) {
    const cleanedItemsForDb = [];
    for (const validItem of validItems) {
      cleanedItemsForDb.push({
        product: new mongoose.Types.ObjectId(validItem.productId),
        variant: validItem.variant,
        quantity: validItem.quantity,
      });
    }

    await Cart.updateOne(
      { user: userId },
      { $set: { items: cleanedItemsForDb } }
    );
  }

  return validItems;
}

export async function saveUserCart(
  userId: string,
  incomingItems: RawCartInputItem[],
  mode: "replace" | "merge" = "replace"
): Promise<CartItemDTO[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();

  let existingItems: CartItemDTO[] = [];
  if (mode === "merge") {
    existingItems = await getUserCart(userId);
  }

  // Collect all unique valid product IDs from both existing and incoming items.
  const uniqueProductIds: string[] = [];

  for (const existingItem of existingItems) {
    if (!uniqueProductIds.includes(existingItem.productId)) {
      uniqueProductIds.push(existingItem.productId);
    }
  }

  for (const incomingItem of incomingItems) {
    if (
      mongoose.isValidObjectId(incomingItem.productId) &&
      !uniqueProductIds.includes(incomingItem.productId)
    ) {
      uniqueProductIds.push(incomingItem.productId);
    }
  }

  if (uniqueProductIds.length === 0) {
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: [] } },
      { upsert: true, returnDocument: "after" }
    );
    return [];
  }

  const activeProducts = await Product.find({
    _id: { $in: uniqueProductIds },
    isActive: true,
  }).lean();

  const mergedItems: CartItemDTO[] = [];

  // Helper to find an item with the same productId and variant in mergedItems.
  function findMergedItemIndex(productId: string, variant: string): number {
    for (let index = 0; index < mergedItems.length; index++) {
      const current = mergedItems[index];
      if (current.productId === productId && current.variant === variant) {
        return index;
      }
    }
    return -1;
  }

  // 1. Add existing database cart items first (if merging).
  for (const existingItem of existingItems) {
    const product = findProductById(
      activeProducts as Array<IProduct & { _id: unknown }>,
      existingItem.productId
    );
    if (!product || product.stock <= 0) {
      continue;
    }

    const variant = existingItem.variant || product.variants[0] || "Standard";
    const safeQuantity = clampQuantity(existingItem.quantity, product.stock);
    const primaryImage = product.images[0] || "/images/placeholder-product.svg";

    mergedItems.push({
      productId: existingItem.productId,
      name: product.name,
      price: product.price,
      image: primaryImage,
      variant,
      quantity: safeQuantity,
      stock: product.stock,
    });
  }

  // 2. Add or merge incoming items from the client.
  for (const incomingItem of incomingItems) {
    const product = findProductById(
      activeProducts as Array<IProduct & { _id: unknown }>,
      incomingItem.productId
    );
    if (!product || product.stock <= 0) {
      continue;
    }

    const rawVariant = incomingItem.variant || product.variants[0] || "Standard";
    const variant = rawVariant.trim();
    const incomingQuantity = Math.max(1, incomingItem.quantity);
    const primaryImage = product.images[0] || "/images/placeholder-product.svg";

    const existingIndex = findMergedItemIndex(
      String(product._id),
      variant
    );

    if (existingIndex >= 0) {
      const existingMergedItem = mergedItems[existingIndex];
      const combinedQuantity = existingMergedItem.quantity + incomingQuantity;
      existingMergedItem.quantity = clampQuantity(combinedQuantity, product.stock);
      existingMergedItem.price = product.price;
      existingMergedItem.stock = product.stock;
      existingMergedItem.name = product.name;
      existingMergedItem.image = primaryImage;
    } else {
      mergedItems.push({
        productId: String(product._id),
        name: product.name,
        price: product.price,
        image: primaryImage,
        variant,
        quantity: clampQuantity(incomingQuantity, product.stock),
        stock: product.stock,
      });
    }
  }

  const itemsForDb = [];
  for (const item of mergedItems) {
    itemsForDb.push({
      product: new mongoose.Types.ObjectId(item.productId),
      variant: item.variant,
      quantity: item.quantity,
    });
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: itemsForDb } },
    { upsert: true, returnDocument: "after" }
  );

  return mergedItems;
}

export async function clearUserCart(userId: string): Promise<void> {
  if (!mongoose.isValidObjectId(userId)) {
    return;
  }

  await connectToDatabase();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
