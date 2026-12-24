"use client";
import { API_URL } from "@/lib/api";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminDishes } from "@/components/AdminDishes";
import { AdminOrders } from "@/components/AdminOrders";
import { AdminSettings } from "@/components/AdminSettings";

const SECTIONS = [
  { id: "orders", label: "الطلبات" },
  { id: "reservations", label: "الحجوزات" },
  { id: "dishes", label: "الأطباق" },
  { id: "settings", label: "إعدادات المطعم" },
];

export function AdminPanel() {
  const router = useRouter();
  const [section, setSection] = useState("orders");

  async function logout() {
    await fetch(`${API_URL}/api/admin/logout`, { credentials: "include", method: "POST" });
    router.refresh();
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="eyebrow-ar">لوحة الإدارة</p>
          <h1 className="mt-1 text-2xl text-espresso sm:text-3xl">إدارة الدار</h1>
        </div>
        <button type="button" onClick={logout} className="btn-dark px-4 py-2 text-sm">
          خروج
        </button>
      </div>

      <div className="mt-5 flex gap-2 border-b border-espresso/10 pb-3">
        {SECTIONS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            aria-pressed={section === item.id}
            className={`rounded-full px-5 py-2 text-sm font-bold transition ${
              section === item.id
                ? "bg-espresso text-cream"
                : "border border-espresso/15 bg-surface text-espresso/70 hover:border-espresso/35"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-7">
        {section === "orders" ? <AdminOrders /> : null}
        {section === "reservations" ? <AdminDashboard /> : null}
        {section === "dishes" ? <AdminDishes /> : null}
        {section === "settings" ? <AdminSettings /> : null}
      </div>
    </div>
  );
}
