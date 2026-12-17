"use client";

import Link from "next/link";
import { Phone, RotateCcw, ArrowLeft } from "lucide-react";
import { NavBar } from "@/app/components/NavBar";
import { Footer } from "@/app/components/Footer";

// Shown when the listing could not be loaded from Sanity even after retries.
// Pages that were already cached keep serving their last good copy instead.
export default function VehicleError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-dvh bg-gray-50 font-sans antialiased flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="w-full max-w-md text-center bg-white rounded-3xl border border-gray-100 p-10 shadow-sm">
          <div className="w-12 h-12 mx-auto mb-5 rounded-2xl bg-orange-50 flex items-center justify-center">
            <RotateCcw className="w-5 h-5 text-orange-500" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-3">This listing did not load</h1>
          <p className="text-gray-500 text-sm leading-relaxed mb-8">
            Our inventory system did not answer in time. The car is still on the lot, so give it another try, or call us and we will tell you everything about it.
          </p>
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={reset}
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl bg-orange-500 text-white font-bold hover:bg-orange-600 transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Try again
            </button>
            <a
              href="tel:+17176445444"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-xl border-2 border-gray-200 text-gray-700 font-bold hover:border-orange-300 hover:text-orange-600 transition-all"
            >
              <Phone className="w-4 h-4" />
              Call (717) 644-5444
            </a>
            <Link
              href="/inventory"
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl text-gray-500 text-sm font-semibold hover:text-orange-500 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to inventory
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
