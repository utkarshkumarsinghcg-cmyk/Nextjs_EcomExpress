import { connectToDatabase } from "@/lib/mongodb";
import { getDashboardDateRanges } from "@/lib/date-ranges";
import { Order, type IOrder } from "@/models/Order";
import { Product, type IProduct } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";
import type { OrderDTO, OrderStatus, ProductDTO } from "@/types";

export interface AdminDashboardStats {
  orderCounts: {
    total: number;
    pending: number;
    inProgress: number;
    delivered: number;
    cancelledOrRejected: number;
    returnRequested: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    total: number;
  };
  dailyRevenue: {
    dateLabel: string;
    amount: number;
  }[];
  totals: {
    products: number;
    customers: number;
  };
  recentOrders: OrderDTO[];
  lowStockProducts: ProductDTO[];
}

function roundCurrency(amount: number): number {
  return Number(amount.toFixed(2));
}

export async function getAdminDashboardStats(): Promise<AdminDashboardStats> {
  await connectToDatabase();
  const ranges = getDashboardDateRanges();

  const [
    orderStatusCounts,
    revenueSummaryList,
    dailyRevenueRows,
    totalProducts,
    totalCustomers,
    recentOrderDocs,
    lowStockDocs,
  ] = await Promise.all([
    Order.aggregate<{ _id: OrderStatus; count: number }>([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    RevenueEntry.aggregate<{
      today: number;
      yesterday: number;
      thisWeek: number;
      lastWeek: number;
      thisMonth: number;
      total: number;
    }>([
      {
        $group: {
          _id: null,
          today: {
            $sum: {
              $cond: [{ $gte: ["$createdAt", ranges.todayStart] }, "$amount", 0],
            },
          },
          yesterday: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.yesterdayStart] },
                    { $lt: ["$createdAt", ranges.todayStart] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          thisWeek: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", ranges.thisWeekStart] },
                "$amount",
                0,
              ],
            },
          },
          lastWeek: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gte: ["$createdAt", ranges.lastWeekStart] },
                    { $lt: ["$createdAt", ranges.lastWeekEnd] },
                  ],
                },
                "$amount",
                0,
              ],
            },
          },
          thisMonth: {
            $sum: {
              $cond: [
                { $gte: ["$createdAt", ranges.thisMonthStart] },
                "$amount",
                0,
              ],
            },
          },
          total: { $sum: "$amount" },
        },
      },
    ]),
    RevenueEntry.aggregate<{ _id: string; amount: number }>([
      { $match: { createdAt: { $gte: ranges.sevenDaysAgoStart } } },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m-%d",
              date: "$createdAt",
            },
          },
          amount: { $sum: "$amount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Product.countDocuments({ isActive: true }),
    User.countDocuments({ role: "USER" }),
    Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1, name: 1 })
      .limit(8)
      .lean(),
  ]);

  // Build simple lookup object for order counts by status.
  const countsByStatus: Partial<Record<OrderStatus, number>> = {};
  let totalOrders = 0;

  for (const bucket of orderStatusCounts) {
    countsByStatus[bucket._id] = bucket.count;
    totalOrders += bucket.count;
  }

  function getCount(status: OrderStatus): number {
    return countsByStatus[status] ?? 0;
  }

  const revenueSummary = revenueSummaryList[0] ?? {
    today: 0,
    yesterday: 0,
    thisWeek: 0,
    lastWeek: 0,
    thisMonth: 0,
    total: 0,
  };

  // Lookup object for the last 7 days of revenue (YYYY-MM-DD -> amount).
  const amountByDate: Record<string, number> = {};
  for (const row of dailyRevenueRows) {
    amountByDate[row._id] = row.amount;
  }

  const dailyRevenue: { dateLabel: string; amount: number }[] = [];
  for (let daysAgo = 6; daysAgo >= 0; daysAgo--) {
    const dayDate = new Date(ranges.todayStart);
    dayDate.setDate(dayDate.getDate() - daysAgo);

    const isoDateKey = dayDate.toISOString().slice(0, 10);
    const shortLabel = dayDate.toLocaleDateString("en-IN", {
      month: "short",
      day: "numeric",
    });

    dailyRevenue.push({
      dateLabel: shortLabel,
      amount: roundCurrency(amountByDate[isoDateKey] ?? 0),
    });
  }

  const recentOrders: OrderDTO[] = [];
  for (const orderDoc of recentOrderDocs as Array<IOrder | Record<string, unknown>>) {
    recentOrders.push(serializeOrder(orderDoc));
  }

  const lowStockProducts: ProductDTO[] = [];
  for (const productDoc of lowStockDocs as Array<IProduct | Record<string, unknown>>) {
    lowStockProducts.push(serializeProduct(productDoc));
  }

  return {
    orderCounts: {
      total: totalOrders,
      pending: getCount("PENDING"),
      inProgress: getCount("CONFIRMED") + getCount("SHIPPED"),
      delivered: getCount("DELIVERED"),
      cancelledOrRejected: getCount("CANCELLED") + getCount("REJECTED"),
      returnRequested: getCount("RETURN_REQUESTED"),
    },
    revenue: {
      today: roundCurrency(revenueSummary.today),
      yesterday: roundCurrency(revenueSummary.yesterday),
      thisWeek: roundCurrency(revenueSummary.thisWeek),
      lastWeek: roundCurrency(revenueSummary.lastWeek),
      thisMonth: roundCurrency(revenueSummary.thisMonth),
      total: roundCurrency(revenueSummary.total),
    },
    dailyRevenue,
    totals: {
      products: totalProducts,
      customers: totalCustomers,
    },
    recentOrders,
    lowStockProducts,
  };
}
