"use client";
import Link from "next/link";
import { useSettings } from "@/components/SettingsProvider";
export function MobileReserveBar() {
    const restaurant = useSettings();
    return (<div className="fixed inset-x-0 bottom-0 z-40 border-t border-espresso/10 bg-cream/95 p-3 backdrop-blur sm:hidden">
      <div className="flex items-center gap-2">
        <Link href="/reserve" className="btn-gold flex-1 py-3">
          احجز طاولة
        </Link>
        <a href={`tel:${restaurant.phone.tel}`} aria-label="اتصل بالمطعم" className="grid h-12 w-12 place-items-center rounded-full border border-espresso/20 text-espresso">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M6.6 3.5h2.2l1.4 3.6-1.8 1.3a11.5 11.5 0 0 0 5.2 5.2l1.3-1.8 3.6 1.4v2.2c0 1.2-1 2.2-2.2 2.2A15.6 15.6 0 0 1 4.4 5.7c0-1.2 1-2.2 2.2-2.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
          </svg>
        </a>
      </div>
    </div>);
}
