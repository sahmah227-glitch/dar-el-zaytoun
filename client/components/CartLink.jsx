"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { selectCartCount } from "@/lib/features/cartSlice";

export function CartLink({ transparent }) {
  const count = useSelector(selectCartCount);

  return (
    <Link
      href="/checkout"
      aria-label={count > 0 ? `سلة الطلب: ${count} صنف` : "سلة الطلب"}
      className={`relative grid h-12 w-12 place-items-center rounded-full border transition ${
        transparent ? "border-espresso/25 text-espresso hover:border-gold/60" : "border-espresso/15 text-espresso hover:border-gold/60"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
        <path d="M6 8h12l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M9.2 8V6.4a2.8 2.8 0 0 1 5.6 0V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {count > 0 ? (
        <span className="num absolute -top-1.5 -end-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.7rem] font-bold text-espresso ring-2 ring-espresso/70">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
