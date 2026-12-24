"use client";
import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatPhone } from "@/lib/format";
import { ORDER_STATUS_ORDER, orderStatusMeta, orderTypeLabel } from "@/lib/orders";

const TABS = [{ id: "all", label: "الكل" }, ...ORDER_STATUS_ORDER.map((id) => ({ id, label: orderStatusMeta(id, "delivery").label }))];

export function AdminOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("all");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/admin/orders`, { credentials: "include", cache: "no-store" });
      if (response.status === 401) {
        router.refresh();
        return;
      }
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload?.error ?? "مش قادر أجيب الطلبات.");
        return;
      }
      setOrders(payload.orders);
      setStats(payload.stats);
    } catch {
      setError("مفيش اتصال بالسيرفر.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateStatus(id, status) {
    setBusyId(id);
    try {
      const response = await fetch(`${API_URL}/api/admin/orders/${id}`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok || !payload.ok) {
        setError(payload?.error ?? "مش قادر أحدّث الطلب.");
        return;
      }
      await load();
    } catch {
      setError("مفيش اتصال بالسيرفر.");
    } finally {
      setBusyId(null);
    }
  }

  const visible = useMemo(() => (tab === "all" ? orders : orders.filter((order) => order.status === tab)), [orders, tab]);

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl text-espresso">الطلبات</h2>
          <p className="mt-1 text-sm text-espresso/60">كل طلب جاي من الموقع، وحالته بتتحدث من هنا.</p>
        </div>
        <button type="button" onClick={load} className="rounded-full border border-espresso/15 px-4 py-2 text-xs font-bold text-espresso/70">
          تحديث
        </button>
      </div>

      {stats ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "إجمالي الطلبات", value: stats.total },
            { label: "جديد", value: stats.pending },
            { label: "بيتحضر", value: stats.preparing },
            { label: "خرج للتوصيل", value: stats.outForDelivery },
            { label: "اتسلّم", value: stats.delivered },
            { label: "ملغي", value: stats.cancelled },
            { label: "طلبات النهاردة", value: stats.today },
            { label: "إيراد النهاردة", value: `${stats.todayRevenue} ج.م` },
          ].map((item) => (
            <div key={item.label} className="card p-4">
              <p className="text-xs font-semibold text-espresso/45">{item.label}</p>
              <p className="num mt-1 text-2xl font-bold text-bark">{item.value}</p>
            </div>
          ))}
        </div>
      ) : null}

      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((item) => {
          const count = item.id === "all" ? orders.length : orders.filter((order) => order.status === item.id).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-pressed={tab === item.id}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                tab === item.id ? "bg-espresso text-cream" : "border border-espresso/15 text-espresso/65 hover:border-espresso/35"
              }`}
            >
              {item.label}
              <span className="num ms-1.5 opacity-70">{count}</span>
            </button>
          );
        })}
      </div>

      {error ? <p className="mt-4 rounded-xl bg-clay/10 px-4 py-3 text-sm text-clay">{error}</p> : null}

      {loading ? (
        <p className="mt-6 text-sm text-espresso/50">بنحمّل…</p>
      ) : visible.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-espresso/15 px-6 py-10 text-center text-sm text-espresso/50">
          مفيش طلبات هنا
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {visible.map((order) => {
            const status = orderStatusMeta(order.status, order.type);
            return (
              <li key={order.id} className="card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-base font-bold text-espresso">{order.name}</p>
                    <p className="num mt-0.5 text-xs text-espresso/50">{order.ref}</p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-bold ${status.className}`}>{status.label}</span>
                </div>

                <div className="mt-3 grid gap-2 text-sm text-espresso/70 sm:grid-cols-2">
                  <p>
                    <span className="text-xs font-semibold text-espresso/45">الموبايل: </span>
                    <span className="num">{formatPhone(order.phone)}</span>
                  </p>
                  <p>
                    <span className="text-xs font-semibold text-espresso/45">الاستلام: </span>
                    {orderTypeLabel(order.type)}
                  </p>
                  {order.type === "delivery" && order.address ? (
                    <p className="sm:col-span-2">
                      <span className="text-xs font-semibold text-espresso/45">العنوان: </span>
                      {order.address}
                    </p>
                  ) : null}
                  {order.notes ? (
                    <p className="sm:col-span-2">
                      <span className="text-xs font-semibold text-espresso/45">ملاحظات: </span>
                      {order.notes}
                    </p>
                  ) : null}
                </div>

                <ul className="mt-3 space-y-1.5 border-t border-espresso/10 pt-3 text-sm">
                  {order.items.map((item) => (
                    <li key={item.dishId} className="flex items-center justify-between gap-3 text-espresso/70">
                      <span>
                        {item.nameAr} <span className="num text-xs text-espresso/45">× {item.qty}</span>
                      </span>
                      <span className="num text-xs">{item.price * item.qty} ج.م</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-espresso/10 pt-3">
                  <span className="num text-sm font-bold text-bark">الإجمالي: {order.total} ج.م · كاش</span>
                  <div className="flex flex-wrap gap-2">
                    {order.status === "pending" ? (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => updateStatus(order.id, "preparing")}
                        className="rounded-full bg-olive px-3 py-1.5 text-xs font-bold text-cream disabled:opacity-50"
                      >
                        ابدأ التحضير
                      </button>
                    ) : null}
                    {order.status === "preparing" ? (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => updateStatus(order.id, "out_for_delivery")}
                        className="rounded-full bg-gold px-3 py-1.5 text-xs font-bold text-espresso disabled:opacity-50"
                      >
                        {order.type === "pickup" ? "جاهز للاستلام" : "خرج للتوصيل"}
                      </button>
                    ) : null}
                    {order.status === "out_for_delivery" ? (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => updateStatus(order.id, "delivered")}
                        className="rounded-full bg-olive px-3 py-1.5 text-xs font-bold text-cream disabled:opacity-50"
                      >
                        اتسلّم
                      </button>
                    ) : null}
                    {order.status !== "delivered" && order.status !== "cancelled" ? (
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => updateStatus(order.id, "cancelled")}
                        className="rounded-full border border-clay/40 px-3 py-1.5 text-xs font-bold text-clay disabled:opacity-50"
                      >
                        إلغاء
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
