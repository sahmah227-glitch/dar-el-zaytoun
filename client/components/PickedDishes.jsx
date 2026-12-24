"use client";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, decreaseItem, removeItem, selectCartCount, selectCartItems, selectCartTotal } from "@/lib/features/cartSlice";

export function PickedDishes() {
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);

  if (items.length === 0) return null;

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="font-heading text-lg font-bold text-espresso">اختياراتك من المنيو</h2>
        <button type="button" onClick={() => dispatch(clearCart())} className="text-xs font-semibold text-espresso/50 underline-offset-4 hover:text-clay hover:underline">
          فضّي الكل
        </button>
      </div>

      <ul className="mt-4 space-y-3">
        {items.map((item) => (
          <li key={item.id} className="flex items-center justify-between gap-3 border-b border-espresso/10 pb-3 last:border-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-espresso">{item.nameAr}</p>
              <p className="num text-xs text-espresso/55">
                {item.price} ج.م × {item.qty}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => dispatch(decreaseItem(item.id))}
                aria-label={`قلل ${item.nameAr}`}
                className="grid h-7 w-7 place-items-center rounded-full border border-espresso/15 text-espresso/70 transition hover:border-gold/50 hover:text-gold"
              >
                −
              </button>
              <button
                type="button"
                onClick={() => dispatch(removeItem(item.id))}
                aria-label={`شيل ${item.nameAr}`}
                className="grid h-7 w-7 place-items-center rounded-full border border-espresso/15 text-espresso/50 transition hover:border-clay/50 hover:text-clay"
              >
                ×
              </button>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-center justify-between border-t border-espresso/10 pt-3 text-sm">
        <span className="text-espresso/60">{count} طبق</span>
        <span className="num font-bold text-bark">{total} ج.م</span>
      </div>
      <Link href="/checkout" className="btn-gold mt-4 flex min-h-[3.25rem] w-full items-center justify-center py-3.5 text-base font-bold">
        كمّل الطلب
      </Link>
      <p className="mt-2 text-xs leading-relaxed text-espresso/45">
        السلة دي للطلب — تقدر تطلب توصيل أو تستلم من الفرع، والدفع كاش عند الاستلام.
      </p>
    </div>
  );
}
