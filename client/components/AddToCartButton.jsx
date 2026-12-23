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
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold transition ${
        added ? "border-olive/50 bg-olive/15 text-olive" : "border-espresso/15 text-espresso/75 hover:border-gold/50 hover:text-gold"
      } ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
        <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
      {added ? "اتضاف" : "أضف"}
    </button>
  );
}
