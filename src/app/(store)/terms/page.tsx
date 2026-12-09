export default function TermsPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Terms &amp; Return Policy
        </h1>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            1. Orders &amp; Cash on Delivery
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            All orders placed on ShopEase use Cash on Delivery (COD). Inventory is reserved immediately when your order is submitted, and totals are verified on our server at checkout.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            2. Order Cancellation
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            You can cancel an order at any time while its status is Pending or Confirmed. Once an order is Shipped, cancellation is no longer available.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-bold text-slate-900">
            3. 7-Day Return Window
          </h2>
          <p className="text-sm leading-relaxed text-slate-600">
            Delivered orders are eligible for a return request within 7 days of the delivery date. Once approved by our team and received back in stock, the refund ledger is updated accordingly.
          </p>
        </section>
      </div>
    </div>
  );
}
