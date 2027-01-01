"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function OrderTrackForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const clean = code.trim().toUpperCase();
    if (!/^DZ-[A-Z0-9]{5}$/.test(clean)) {
      setError("كود الطلب شكله DZ-XXXXX — راجع الكود اللي وصلك.");
      return;
    }
    setError("");
    router.push(`/checkout/${clean}`);
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6 sm:p-8">
      <label className="block" htmlFor="order-code">
        <span className="text-xs font-semibold text-espresso/60">كود الطلب</span>
        <input
          id="order-code"
          type="text"
          value={code}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? "order-code-error" : "order-code-hint"}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => setCode(event.target.value)}
          placeholder="DZ-7K4QP"
          dir="ltr"
          className="num mt-1.5 w-full rounded-xl border border-espresso/15 bg-cream/60 px-3.5 py-2.5 text-sm uppercase text-espresso outline-none focus:border-gold"
        />
      </label>
      <p id="order-code-hint" className="mt-1.5 text-xs text-espresso/55">
        الكود بيظهر بعد تأكيد الطلب، شكله DZ-XXXXX.
      </p>
      {error ? (
        <p id="order-code-error" role="alert" className="mt-2 text-xs font-semibold text-clay">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn-dark mt-4 w-full py-3 text-sm">
        شوف حالة الطلب
      </button>
    </form>
  );
}
