import type { OrderStatus, UserRole } from "@/types";

export const RETURN_WINDOW_DAYS = 7;

export interface TransitionRule {
  to: OrderStatus;
  allowedRoles: UserRole[];
  label: string;
  requiresReason: boolean;
  tone: "primary" | "success" | "danger" | "warning";
}

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING: {
    label: "Pending",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Order placed, waiting for store confirmation.",
  },
  CONFIRMED: {
    label: "Confirmed",
    badgeClass: "bg-blue-100 text-blue-800 border-blue-200",
    description: "Order accepted and being prepared for dispatch.",
  },
  SHIPPED: {
    label: "Shipped",
    badgeClass: "bg-indigo-100 text-indigo-800 border-indigo-200",
    description: "Order handed to the courier.",
  },
  DELIVERED: {
    label: "Delivered",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Order delivered to the customer.",
  },
  CANCELLED: {
    label: "Cancelled",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Order cancelled before shipping.",
  },
  REJECTED: {
    label: "Rejected",
    badgeClass: "bg-rose-100 text-rose-800 border-rose-200",
    description: "Order rejected by the store.",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    badgeClass: "bg-orange-100 text-orange-800 border-orange-200",
    description: "Customer requested a return after delivery.",
  },
  RETURNED: {
    label: "Returned",
    badgeClass: "bg-purple-100 text-purple-800 border-purple-200",
    description: "Return approved and item received back.",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    badgeClass: "bg-red-100 text-red-800 border-red-200",
    description: "Return request declined after review.",
  },
};

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, TransitionRule[]> = {
  PENDING: [
    {
      to: "CONFIRMED",
      allowedRoles: ["ADMIN"],
      label: "Confirm Order",
      requiresReason: false,
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
      tone: "danger",
    },
  ],
  CONFIRMED: [
    {
      to: "SHIPPED",
      allowedRoles: ["ADMIN"],
      label: "Mark Shipped",
      requiresReason: false,
      tone: "primary",
    },
    {
      to: "REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Order",
      requiresReason: true,
      tone: "danger",
    },
    {
      to: "CANCELLED",
      allowedRoles: ["USER", "ADMIN"],
      label: "Cancel Order",
      requiresReason: true,
      tone: "danger",
    },
  ],
  SHIPPED: [
    {
      to: "DELIVERED",
      allowedRoles: ["ADMIN"],
      label: "Mark Delivered",
      requiresReason: false,
      tone: "success",
    },
  ],
  DELIVERED: [
    {
      to: "RETURN_REQUESTED",
      allowedRoles: ["USER"],
      label: "Request Return",
      requiresReason: true,
      tone: "warning",
    },
  ],
  RETURN_REQUESTED: [
    {
      to: "RETURNED",
      allowedRoles: ["ADMIN"],
      label: "Approve Return",
      requiresReason: true,
      tone: "success",
    },
    {
      to: "RETURN_REJECTED",
      allowedRoles: ["ADMIN"],
      label: "Reject Return",
      requiresReason: true,
      tone: "danger",
    },
  ],
  CANCELLED: [],
  REJECTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const TERMINAL_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export const STOCK_RESTORE_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURNED",
];

export const REASON_REQUIRED_STATUSES: OrderStatus[] = [
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
];

export function isWithinReturnWindow(
  deliveredAt?: Date | string | null,
  currentDate: Date = new Date()
): boolean {
  if (!deliveredAt) {
    return false;
  }

  const deliveredDate =
    typeof deliveredAt === "string" ? new Date(deliveredAt) : deliveredAt;

  if (Number.isNaN(deliveredDate.getTime())) {
    return false;
  }

  const millisecondsElapsed = currentDate.getTime() - deliveredDate.getTime();
  const maxReturnMilliseconds = RETURN_WINDOW_DAYS * 24 * 60 * 60 * 1000;

  return (
    millisecondsElapsed >= 0 && millisecondsElapsed <= maxReturnMilliseconds
  );
}

export function getAllowedNextTransitions(
  currentStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null
): TransitionRule[] {
  const possibleRules = ORDER_STATUS_TRANSITIONS[currentStatus] ?? [];
  const allowedRules: TransitionRule[] = [];

  for (const rule of possibleRules) {
    if (!rule.allowedRoles.includes(role)) {
      continue;
    }

    if (currentStatus === "DELIVERED" && rule.to === "RETURN_REQUESTED") {
      if (!isWithinReturnWindow(deliveredAt)) {
        continue;
      }
    }

    allowedRules.push(rule);
  }

  return allowedRules;
}

export function validateOrderTransition(
  fromStatus: OrderStatus,
  toStatus: OrderStatus,
  role: UserRole,
  deliveredAt?: Date | string | null,
  reason?: string
): { valid: true; rule: TransitionRule } | { valid: false; error: string } {
  const possibleRules = ORDER_STATUS_TRANSITIONS[fromStatus] ?? [];

  let matchingRule: TransitionRule | null = null;
  for (const rule of possibleRules) {
    if (rule.to === toStatus) {
      matchingRule = rule;
      break;
    }
  }

  if (!matchingRule) {
    return {
      valid: false,
      error: `Invalid order status transition from ${fromStatus} to ${toStatus}.`,
    };
  }

  if (!matchingRule.allowedRoles.includes(role)) {
    return {
      valid: false,
      error: `Role ${role} is not permitted to transition order from ${fromStatus} to ${toStatus}.`,
    };
  }

  if (fromStatus === "DELIVERED" && toStatus === "RETURN_REQUESTED") {
    if (!isWithinReturnWindow(deliveredAt)) {
      return {
        valid: false,
        error: `Return window of ${RETURN_WINDOW_DAYS} days from delivery has expired.`,
      };
    }
  }

  if (matchingRule.requiresReason) {
    const trimmedReason = reason ? reason.trim() : "";
    if (trimmedReason.length < 3) {
      return {
        valid: false,
        error: `A short reason (at least 3 characters) is required when changing status to ${toStatus}.`,
      };
    }
  }

  return { valid: true, rule: matchingRule };
}
