import { requireUser } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { CheckoutFormClient } from "@/components/account/CheckoutFormClient";

export default async function CheckoutPage() {
  const user = await requireUser("/checkout");
  const cartItems = await getUserCart(user.id);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900">Checkout</h2>
        <p className="text-sm text-slate-500">
          Confirm your delivery address and place your Cash on Delivery order.
        </p>
      </div>
      <CheckoutFormClient items={cartItems} defaultName={user.name} />
    </div>
  );
}
