import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Contact Us
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Have questions about an existing order, delivery timeline, or return request? Our support team is ready to help.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <Mail className="h-5 w-5 text-blue-600" />
            <h2 className="mt-3 text-sm font-bold text-slate-900">Email Support</h2>
            <p className="mt-1 text-sm text-slate-600">support@shopease.example</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <Phone className="h-5 w-5 text-blue-600" />
            <h2 className="mt-3 text-sm font-bold text-slate-900">Phone</h2>
            <p className="mt-1 text-sm text-slate-600">+1 (800) 555-0199</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <MapPin className="h-5 w-5 text-blue-600" />
            <h2 className="mt-3 text-sm font-bold text-slate-900">Warehouse</h2>
            <p className="mt-1 text-sm text-slate-600">
              450 Commerce Ave, Austin, TX 78701
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
