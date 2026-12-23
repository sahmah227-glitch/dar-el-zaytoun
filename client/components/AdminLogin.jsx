"use client";
import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useState } from "react";
export function AdminLogin() {
    const router = useRouter();
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    async function handleSubmit(event) {
        event.preventDefault();
        setLoading(true);
        setError("");
        try {
            const response = await fetch(`${API_URL}/api/admin/login`, { credentials: "include",
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password }),
            });
            const payload = await response.json().catch(() => ({}));
            if (response.ok && payload.ok) {
                router.refresh();
                return;
            }
            setError(payload?.error ?? "حصلت مشكلة، جرب تاني.");
        }
        catch {
            setError("مفيش اتصال بالسيرفر.");
        }
        finally {
            setLoading(false);
        }
    }
    return (<div className="mx-auto max-w-md">
      <div className="card p-7 sm:p-8">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-sand text-brass">
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
            <rect x="4.5" y="10" width="15" height="9.5" rx="2.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M8.2 10V7.6a3.8 3.8 0 0 1 7.6 0V10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            <circle cx="12" cy="14.8" r="1.3" fill="currentColor"/>
          </svg>
        </span>
        <h1 className="mt-4 text-2xl text-espresso">لوحة الحجوزات</h1>
        <p className="mt-1 text-sm text-espresso/60">ادخل كلمة السر عشان تشوف الحجوزات وتأكدها.</p>

        <form onSubmit={handleSubmit} className="mt-6">
          <label htmlFor="password" className="label">
            كلمة السر
          </label>
          <input id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" className={`field ${error ? "field-error" : ""}`} placeholder="••••••••"/>
          {error ? <p className="mt-2 text-xs font-semibold text-clay">{error}</p> : null}
          <button type="submit" disabled={loading} className="btn-dark mt-5 w-full disabled:opacity-60">
            {loading ? "بندخل…" : "دخول"}
          </button>
        </form>
      </div>
    </div>);
}
