import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder } from "@/models/Order";
import { Product, type IProduct } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { calculateShippingFee } from "@/lib/constants";
import {
  STOCK_RESTORE_STATUSES,
  validateOrderTransition,
} from "@/lib/order-status";
import { ServiceError } from "@/lib/services/errors";
import type { CheckoutFormInput } from "@/lib/validations/checkout.schema";
import type {
  OrderDTO,
  OrderItemDTO,
  OrderStatus,
  OrderStatusHistoryDTO,
  UserRole,
} from "@/types";

function toIsoDate(value: unknown): string {
  if (value) {
    return new Date(String(value)).toISOString();
  }
  return new Date().toISOString();
}

function serializeOrderItems(rawItems: unknown): OrderItemDTO[] {
  if (!Array.isArray(rawItems)) {
    return [];
  }

  const items: OrderItemDTO[] = [];
  for (const item of rawItems as Array<Record<string, unknown>>) {
    items.push({
      product: String(item.product),
      name: String(item.name ?? ""),
      image: String(item.image ?? "/images/placeholder-product.svg"),
      price: Number(item.price ?? 0),
      variant: String(item.variant ?? "Standard"),
      quantity: Number(item.quantity ?? 1),
    });
  }
  return items;
}

function serializeStatusHistory(rawHistory: unknown): OrderStatusHistoryDTO[] {
  if (!Array.isArray(rawHistory)) {
    return [];
  }

  const history: OrderStatusHistoryDTO[] = [];
  for (const entry of rawHistory as Array<Record<string, unknown>>) {
    history.push({
      status: String(entry.status) as OrderStatus,
      changedBy: String(entry.changedBy ?? ""),
      role: String(entry.role ?? "USER") as UserRole,
      note: entry.note ? String(entry.note) : undefined,
      changedAt: toIsoDate(entry.changedAt),
    });
  }
  return history;
}

export function serializeOrder(
  document: IOrder | Record<string, unknown>
): OrderDTO {
  const raw = document as unknown as Record<string, unknown>;
  const rawUser = raw.user as Record<string, unknown> | string | undefined;

  let formattedUser = {
    _id: String(rawUser ?? ""),
    name: "Customer",
    email: "",
  };

  if (rawUser && typeof rawUser === "object" && "_id" in rawUser) {
    formattedUser = {
      _id: String(rawUser._id),
      name: String(rawUser.name ?? "Customer"),
      email: String(rawUser.email ?? ""),
    };
  }

  const rawAddress = (raw.shippingAddress ?? {}) as Record<string, unknown>;

  return {
    _id: String(raw._id),
    orderNumber: String(raw.orderNumber ?? ""),
    user: formattedUser,
    items: serializeOrderItems(raw.items),
    shippingAddress: {
      fullName: String(rawAddress.fullName ?? ""),
      phone: String(rawAddress.phone ?? ""),
      addressLine: String(rawAddress.addressLine ?? ""),
      city: String(rawAddress.city ?? ""),
      state: String(rawAddress.state ?? ""),
      pincode: String(rawAddress.pincode ?? ""),
    },
    subtotal: Number(raw.subtotal ?? 0),
    shippingFee: Number(raw.shippingFee ?? 0),
    total: Number(raw.total ?? 0),
    paymentMethod: "COD",
    status: String(raw.status ?? "PENDING") as OrderStatus,
    statusHistory: serializeStatusHistory(raw.statusHistory),
    deliveredAt: raw.deliveredAt ? toIsoDate(raw.deliveredAt) : undefined,
    createdAt: toIsoDate(raw.createdAt),
    updatedAt: toIsoDate(raw.updatedAt),
  };
}

function serializeOrderList(
  documents: Array<IOrder | Record<string, unknown>>
): OrderDTO[] {
  const orders: OrderDTO[] = [];
  for (const doc of documents) {
    orders.push(serializeOrder(doc));
  }
  return orders;
}

function findProductInList(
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

async function restoreStockForItems(
  items: Array<{ productId: mongoose.Types.ObjectId; quantity: number }>
) {
  for (const item of items) {
    await Product.updateOne(
      { _id: item.productId },
      { $inc: { stock: item.quantity } }
    );
  }
}

export async function placeOrderFromUserCart(
  userId: string,
  shippingAddress: CheckoutFormInput
): Promise<OrderDTO> {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ServiceError("Invalid user session.", 401);
  }

  await connectToDatabase();

  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) {
    throw new ServiceError(
      "Your cart is empty. Add products before checking out.",
      400
    );
  }

  const productIds = [];
  for (const item of cart.items) {
    productIds.push(item.product);
  }

  const products = await Product.find({ _id: { $in: productIds } }).lean();

  // Check availability and stock for every cart item first.
  for (const cartItem of cart.items) {
    const product = findProductInList(
      products as Array<IProduct & { _id: unknown }>,
      String(cartItem.product)
    );

    if (!product || !product.isActive) {
      throw new ServiceError(
        "One or more items in your cart are no longer available.",
        409
      );
    }

    if (product.stock < cartItem.quantity) {
      throw new ServiceError(
        `"${product.name}" only has ${product.stock} item(s) left in stock.`,
        409
      );
    }
  }

  // Decrease stock one by one; roll back if any product runs out concurrently.
  const decrementedItems: Array<{
    productId: mongoose.Types.ObjectId;
    quantity: number;
  }> = [];
  const orderItems = [];
  let subtotal = 0;

  try {
    for (const cartItem of cart.items) {
      const product = findProductInList(
        products as Array<IProduct & { _id: unknown }>,
        String(cartItem.product)
      );
      if (!product) {
        throw new ServiceError("Product not found.", 404);
      }

      const updatedProduct = await Product.findOneAndUpdate(
        {
          _id: product._id,
          isActive: true,
          stock: { $gte: cartItem.quantity },
        },
        { $inc: { stock: -cartItem.quantity } },
        { returnDocument: "after" }
      );

      if (!updatedProduct) {
        throw new ServiceError(
          `"${product.name}" just went out of stock or has insufficient quantity.`,
          409
        );
      }

      decrementedItems.push({
        productId: product._id,
        quantity: cartItem.quantity,
      });

      subtotal += product.price * cartItem.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.images[0] || "/images/placeholder-product.svg",
        price: product.price,
        variant: cartItem.variant || product.variants[0] || "Standard",
        quantity: cartItem.quantity,
      });
    }
  } catch (error) {
    await restoreStockForItems(decrementedItems);
    throw error;
  }

  subtotal = Number(subtotal.toFixed(2));
  const shippingFee = calculateShippingFee(subtotal);
  const total = Number((subtotal + shippingFee).toFixed(2));
  const orderNumber = generateOrderNumber();

  try {
    const createdOrder = await Order.create({
      orderNumber,
      user: new mongoose.Types.ObjectId(userId),
      items: orderItems,
      shippingAddress,
      subtotal,
      shippingFee,
      total,
      paymentMethod: "COD",
      status: "PENDING",
      statusHistory: [
        {
          status: "PENDING",
          changedBy: new mongoose.Types.ObjectId(userId),
          role: "USER",
          note: "Order placed via Cash on Delivery.",
          changedAt: new Date(),
        },
      ],
    });

    await Cart.updateOne({ user: userId }, { $set: { items: [] } });

    const populatedOrder = await Order.findById(createdOrder._id)
      .populate("user", "name email")
      .lean();

    return serializeOrder(populatedOrder ?? createdOrder.toObject());
  } catch (error) {
    await restoreStockForItems(decrementedItems);
    throw error;
  }
}

export async function listOrdersForUser(
  userId: string,
  filterGroup?: string
): Promise<OrderDTO[]> {
  if (!mongoose.isValidObjectId(userId)) {
    return [];
  }

  await connectToDatabase();

  const filter: Record<string, unknown> = {
    user: new mongoose.Types.ObjectId(userId),
  };

  if (filterGroup === "active") {
    filter.status = { $in: ["PENDING", "CONFIRMED", "SHIPPED"] };
  } else if (filterGroup === "delivered") {
    filter.status = "DELIVERED";
  } else if (filterGroup === "cancelled") {
    filter.status = { $in: ["CANCELLED", "REJECTED"] };
  } else if (filterGroup === "returns") {
    filter.status = {
      $in: ["RETURN_REQUESTED", "RETURNED", "RETURN_REJECTED"],
    };
  }

  const orderDocs = await Order.find(filter)
    .populate("user", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return serializeOrderList(orderDocs);
}

export async function listAllOrdersForAdmin(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<{
  orders: OrderDTO[];
  total: number;
  page: number;
  totalPages: number;
}> {
  await connectToDatabase();

  const page = Math.max(1, Number(params.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(params.limit) || 15));
  const skipCount = (page - 1) * limit;

  const filter: Record<string, unknown> = {};
  if (params.status && params.status !== "ALL") {
    filter.status = params.status;
  }

  if (params.search && params.search.trim() !== "") {
    const searchText = params.search.trim();
    const safePattern = searchText.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const searchRegex = new RegExp(safePattern, "i");

    const matchingUsers = await User.find({
      $or: [{ email: searchRegex }, { name: searchRegex }],
    })
      .select("_id")
      .lean();

    const matchingUserIds = [];
    for (const matchedUser of matchingUsers) {
      matchingUserIds.push(matchedUser._id);
    }

    if (matchingUserIds.length > 0) {
      filter.$or = [
        { orderNumber: searchRegex },
        { user: { $in: matchingUserIds } },
      ];
    } else {
      filter.orderNumber = searchRegex;
    }
  }

  const [orderDocs, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skipCount)
      .limit(limit)
      .lean(),
    Order.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    orders: serializeOrderList(orderDocs),
    total,
    page,
    totalPages,
  };
}

export async function getOrderByIdForActor(
  orderId: string,
  actorId: string,
  actorRole: UserRole
): Promise<OrderDTO | null> {
  if (!mongoose.isValidObjectId(orderId)) {
    return null;
  }

  await connectToDatabase();

  const orderDoc = await Order.findById(orderId)
    .populate("user", "name email")
    .lean();

  if (!orderDoc) {
    return null;
  }

  let ownerId = String(orderDoc.user);
  if (
    orderDoc.user &&
    typeof orderDoc.user === "object" &&
    "_id" in orderDoc.user
  ) {
    ownerId = String((orderDoc.user as unknown as { _id: unknown })._id);
  }

  if (actorRole !== "ADMIN" && ownerId !== actorId) {
    return null;
  }

  return serializeOrder(orderDoc);
}

export async function transitionOrderStatus(params: {
  orderId: string;
  nextStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  reason?: string;
}): Promise<OrderDTO> {
  const { orderId, nextStatus, actorId, actorRole, reason } = params;

  if (!mongoose.isValidObjectId(orderId)) {
    throw new ServiceError("Invalid order ID.", 400);
  }

  await connectToDatabase();

  const existingOrder = await Order.findById(orderId);
  if (!existingOrder) {
    throw new ServiceError("Order not found.", 404);
  }

  if (actorRole !== "ADMIN" && String(existingOrder.user) !== actorId) {
    throw new ServiceError(
      "You do not have permission to update this order.",
      403
    );
  }

  const transitionCheck = validateOrderTransition(
    existingOrder.status,
    nextStatus,
    actorRole,
    existingOrder.deliveredAt,
    reason
  );

  if (!transitionCheck.valid) {
    throw new ServiceError(transitionCheck.error, 409);
  }

  const currentTime = new Date();
  let statusNote = `Status updated to ${nextStatus}.`;
  if (reason && reason.trim() !== "") {
    statusNote = reason.trim();
  }

  const fieldsToUpdate: Record<string, unknown> = { status: nextStatus };
  if (nextStatus === "DELIVERED") {
    fieldsToUpdate.deliveredAt = currentTime;
  }

  const updatedOrder = await Order.findOneAndUpdate(
    { _id: existingOrder._id, status: existingOrder.status },
    {
      $set: fieldsToUpdate,
      $push: {
        statusHistory: {
          status: nextStatus,
          changedBy: new mongoose.Types.ObjectId(actorId),
          role: actorRole,
          note: statusNote,
          changedAt: currentTime,
        },
      },
    },
    { returnDocument: "after" }
  )
    .populate("user", "name email")
    .lean();

  if (!updatedOrder) {
    throw new ServiceError(
      "Order status was modified concurrently. Please refresh and try again.",
      409
    );
  }

  // Restore product stock when an order is cancelled, rejected, or returned.
  if (STOCK_RESTORE_STATUSES.includes(nextStatus)) {
    for (const item of updatedOrder.items) {
      await Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } }
      );
    }
  }

  // Record Cash on Delivery revenue on delivery, and refund entry on return.
  if (nextStatus === "DELIVERED") {
    await RevenueEntry.findOneAndUpdate(
      { order: updatedOrder._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updatedOrder._id,
          type: "SALE",
          amount: Math.abs(updatedOrder.total),
          createdAt: currentTime,
        },
      },
      { upsert: true }
    );
  } else if (nextStatus === "RETURNED") {
    await RevenueEntry.findOneAndUpdate(
      { order: updatedOrder._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updatedOrder._id,
          type: "REFUND",
          amount: -Math.abs(updatedOrder.total),
          createdAt: currentTime,
        },
      },
      { upsert: true }
    );
  }

  return serializeOrder(updatedOrder);
}

function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `SS-${year}-${randomDigits}`;
}
