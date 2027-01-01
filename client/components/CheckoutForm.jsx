"use client";
import { API_URL } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { clearCart, decreaseItem, removeItem, selectCartCount, selectCartItems, selectCartTotal } from "@/lib/features/cartSlice";
import { orderSchema } from "@/lib/validation";

export function CheckoutForm({ phoneDisplay }) {
  const router = useRouter();
  const dispatch = useDispatch();
  const items = useSelector(selectCartItems);
  const count = useSelector(selectCartCount);
  const total = useSelector(selectCartTotal);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [type, setType] = useState("delivery");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (items.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="text-lg text-espresso">السلة فاضية</p>
        <p className="mt-2 text-sm text-espresso/60">اختار أطباقك من المنيو الأول وبعدين كمّل الطلب.</p>
        <Link href="/menu" className="btn-dark mt-5 inline-flex px-5 py-2.5 text-sm">
          شوف المنيو
        </Link>
      </div>
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setErrors({});

    const payload = {
      name,
      phone,
      type,
      address: type === "delivery" ? address : "",
      notes,
      items: items.map((item) => ({ id: item.id, qty: item.qty })),
    };

    const parsed = orderSchema.safeParse(payload);
    if (!parsed.success) {
      const nextErrors = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "form");
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      }
      setErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(`${API_URL}/api/orders`, {
        credentials: "include",
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        if (result?.fieldErrors) setErrors(result.fieldErrors);
        if (result?.error) setFormError(result.error);
        if (!result?.fieldErrors && !result?.error) setFormError("حصلت مشكلة، جرب تاني.");
        return;
      }
      dispatch(clearCart());
      router.push(`/checkout/${result.ref}`);
    } catch {
      setFormError("مفيش اتصال بالسيرفر. اتأكد من النت وجرب تاني.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
      <form onSubmit={handleSubmit} noValidate className="card p-6 sm:p-8">
        <h2 className="text-lg text-espresso">بيانات الطلب</h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-xs font-semibold text-espresso/60">الاسم بالكامل</span>
            <input
              id="order-name"
              type="text"
              value={name}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "order-name-error" : undefined}
              onChange={(event) => setName(event.target.value)}
              placeholder="مثال: سارة أحمد"
              className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-cream/60 px-3.5 py-2.5 text-sm text-espresso outline-none focus:border-gold"
            />
            {errors.name ? <span id="order-name-error" role="alert" className="mt-1 block text-xs text-clay">{errors.name}</span> : null}
          </label>

          <label className="block">
            <span className="text-xs font-semibold text-espresso/60">رقم الموبايل</span>
            <input
              id="order-phone"
              type="tel"
              value={phone}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? "order-phone-error" : undefined}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="01012345678"
              dir="ltr"
              className="num mt-1.5 w-full rounded-xl border border-espresso/15 bg-cream/60 px-3.5 py-2.5 text-sm text-espresso outline-none focus:border-gold"
            />
            {errors.phone ? <span id="order-phone-error" role="alert" className="mt-1 block text-xs text-clay">{errors.phone}</span> : null}
          </label>
        </div>

        <fieldset className="mt-5">
          <legend className="text-xs font-semibold text-espresso/60">طريقة الاستلام</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {[
              { id: "delivery", label: "توصيل للعنوان" },
              { id: "pickup", label: "استلام من الفرع" },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setType(option.id)}
                aria-pressed={type === option.id}
                className={`rounded-xl border px-4 py-3 text-sm font-bold transition ${
                  type === option.id
                    ? "border-gold bg-gold/15 text-brass"
                    : "border-espresso/15 bg-cream/60 text-espresso/70 hover:border-espresso/35"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>

        {type === "delivery" ? (
          <label className="mt-5 block">
            <span className="text-xs font-semibold text-espresso/60">العنوان</span>
            <textarea
              id="order-address"
              value={address}
              aria-invalid={Boolean(errors.address)}
              aria-describedby={errors.address ? "order-address-error" : undefined}
              onChange={(event) => setAddress(event.target.value)}
              rows={2}
              placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"
              className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-cream/60 px-3.5 py-2.5 text-sm text-espresso outline-none focus:border-gold"
            />
            {errors.address ? <span id="order-address-error" role="alert" className="mt-1 block text-xs text-clay">{errors.address}</span> : null}
          </label>
        ) : (
          <p className="mt-5 rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-espresso/60">
            الاستلام من الفرع: ١٧ شارع ٩، المعادي، القاهرة. هنكلمك لما الطلب يبقى جاهز.
          </p>
        )}

        <label className="mt-5 block">
          <span className="text-xs font-semibold text-espresso/60">ملاحظات (اختياري)</span>
          <textarea
            id="order-notes"
            value={notes}
            aria-invalid={Boolean(errors.notes)}
            aria-describedby={errors.notes ? "order-notes-error" : undefined}
            onChange={(event) => setNotes(event.target.value)}
            rows={2}
            placeholder="مثال: من غير شطة، الجرس معطل"
            className="mt-1.5 w-full rounded-xl border border-espresso/15 bg-cream/60 px-3.5 py-2.5 text-sm text-espresso outline-none focus:border-gold"
          />
          {errors.notes ? <span id="order-notes-error" role="alert" className="mt-1 block text-xs text-clay">{errors.notes}</span> : null}
        </label>

        <div className="mt-6 rounded-xl bg-surface px-4 py-3 text-xs leading-relaxed text-espresso/65">
          الدفع كاش عند الاستلام. مفيش دفع أونلاين ومفيش بيانات كارت.
        </div>

        {formError ? <p role="alert" className="mt-4 rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">{formError}</p> : null}

        <button
          type="submit"
          disabled={submitting}
          className="btn-gold mt-5 w-full min-h-[3.5rem] py-4 text-base font-bold shadow-[0_18px_40px_-18px_rgba(242,84,45,0.9)] disabled:opacity-60"
        >
          {submitting ? "بنبعت الطلب…" : `أكّد الطلب · ${total} ج.م`}
        </button>
        <p className="mt-3 text-center text-xs text-espresso/55">
          محتاج مساعدة؟ كلمنا على <span className="num">{phoneDisplay}</span>
        </p>
      </form>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="card p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg text-espresso">طلبك</h2>
            <span className="num text-xs text-espresso/50">{count} صنف</span>
          </div>

          <ul className="mt-4 space-y-3">
            {items.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 border-b border-espresso/10 pb-3 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-espresso">{item.nameAr}</p>
                  <p className="num text-xs text-espresso/55">
                    {item.price} ج.م × {item.qty} = {item.price * item.qty} ج.م
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => dispatch(decreaseItem(item.id))}
                      aria-label={`قلل ${item.nameAr}`}
                      className="grid h-9 w-9 place-items-center rounded-full border border-espresso/20 text-base text-espresso/70 hover:border-gold/50 hover:text-gold"
                    >
                      −
                    </button>
                    <button
                      type="button"
                      onClick={() => dispatch(removeItem(item.id))}
                      aria-label={`شيل ${item.nameAr}`}
                      className="grid h-9 w-9 place-items-center rounded-full border border-espresso/20 text-base text-espresso/50 hover:border-clay/50 hover:text-clay"
                    >
                      ×
                    </button>
                  </div>
                </div>
                <span className="num shrink-0 text-sm font-bold text-bark">{item.price * item.qty} ج.م</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-espresso/10 pt-3">
            <span className="text-sm text-espresso/60">الإجمالي</span>
            <span className="num text-lg font-bold text-bark">{total} ج.م</span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-espresso/55">
            السعر النهائي بيتحسب من المنيو وقت التأكيد، والتوصيل مجاني داخل المعادي.
          </p>
        </div>
      </aside>
    </div>
  );
}
