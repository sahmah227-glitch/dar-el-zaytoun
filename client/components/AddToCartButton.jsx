"use client";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { addItem } from "@/lib/features/cartSlice";

export function AddToCartButton({ dish, className = "" }) {
  const dispatch = useDispatch();
  const [added, setAdded] = useState(false);

  function handleAdd() {
    dispatch(addItem({ id: dish.id, nameAr: dish.nameAr, name: dish.name, price: dish.price, image: dish.image }));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <button
      type="button"
      onClick={handleAdd}
      aria-label={`أضف ${dish.nameAr} لاختياراتك`}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-sm font-bold transition ${
        added ? "border-olive/50 bg-olive/15 text-olive" : "border-gold/45 bg-gold/10 text-brass hover:bg-gold/20"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {added ? "اتضاف" : "أضف"}
    </button>
  );
}
