"use client";
import Link from "next/link";
import { useSelector } from "react-redux";
import { selectCartCount } from "@/lib/features/cartSlice";

export function CartLink({ transparent }) {
  const count = useSelector(selectCartCount);

  return (
    <Link
      href="/reserve"
      aria-label={count > 0 ? `اختياراتك: ${count} طبق` : "اختياراتك من المنيو"}
      className={`relative grid h-11 w-11 place-items-center rounded-full border transition ${
        transparent ? "border-espresso/25 text-espresso hover:border-gold/60" : "border-espresso/15 text-espresso hover:border-gold/60"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
        <path d="M6 8h12l-1.2 11.2a1.5 1.5 0 0 1-1.5 1.3H8.7a1.5 1.5 0 0 1-1.5-1.3L6 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
        <path d="M9.2 8V6.4a2.8 2.8 0 0 1 5.6 0V8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      {count > 0 ? (
        <span className="num absolute -top-1 -end-1 grid h-5 min-w-5 place-items-center rounded-full bg-gold px-1 text-[0.62rem] font-bold text-espresso">
          {count}
        </span>
      ) : null}
    </Link>
  );
}
