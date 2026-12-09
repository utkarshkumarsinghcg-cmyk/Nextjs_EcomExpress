"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { adminUpdateOrderStatusAction } from "@/actions/order.actions";
import {
  getAllowedNextTransitions,
  type TransitionRule,
} from "@/lib/order-status";
import type { OrderStatus } from "@/types";

export function AdminOrderActionsClient({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const router = useRouter();
  const allowedRules = getAllowedNextTransitions(currentStatus, "ADMIN");

  const [selectedRule, setSelectedRule] = useState<TransitionRule | null>(null);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);

  if (allowedRules.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
        This order is in a terminal or customer-managed state (
        <span className="font-semibold text-slate-700">{currentStatus}</span>). No admin transitions are available.
      </div>
    );
  }

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRule) return;
    setSubmitting(true);
    setFeedback(null);

    const res = await adminUpdateOrderStatusAction({
      orderId,
      nextStatus: selectedRule.to,
      reason: reason.trim() || undefined,
    });

    setSubmitting(false);
    if (res.success) {
      setSelectedRule(null);
      setReason("");
      setFeedback({ type: "success", text: res.message });
      router.refresh();
    } else {
      setFeedback({ type: "error", text: res.message });
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            Status Transitions
          </h3>
          <p className="text-xs text-slate-500">
            Only valid next states allowed by the order workflow are shown.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {allowedRules.map((rule) => {
            const btnStyle =
              rule.tone === "danger"
                ? "border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                : rule.tone === "success"
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-indigo-600 text-white hover:bg-indigo-700";

            return (
              <button
                key={rule.to}
                type="button"
                onClick={() => {
                  setSelectedRule(rule);
                  setReason("");
                  setFeedback(null);
                }}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${btnStyle}`}
              >
                {rule.label}
              </button>
            );
          })}
        </div>
      </div>

      {selectedRule && (
        <form
          onSubmit={handleConfirm}
          className="space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <p className="text-sm font-semibold text-slate-900">
            Confirm action: {selectedRule.label} (&rarr; {selectedRule.to})
          </p>

          <div>
            <label
              htmlFor="admin-transition-note"
              className="block text-xs font-medium text-slate-700"
            >
              {selectedRule.requiresReason
                ? "Reason (required)"
                : "Internal / Customer Note (optional)"}
            </label>
            <textarea
              id="admin-transition-note"
              rows={2}
              required={selectedRule.requiresReason}
              minLength={selectedRule.requiresReason ? 3 : undefined}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                selectedRule.requiresReason
                  ? "Enter reason for rejection, cancellation, or return decision..."
                  : "Optional note recorded in status history..."
              }
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
            >
              {submitting ? "Updating..." : `Confirm ${selectedRule.label}`}
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedRule(null);
                setReason("");
              }}
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <p
          role="alert"
          className={`text-sm font-medium ${
            feedback.type === "error" ? "text-rose-600" : "text-emerald-700"
          }`}
        >
          {feedback.text}
        </p>
      )}
    </div>
  );
}
