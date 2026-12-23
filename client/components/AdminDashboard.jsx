"use client";
import { API_URL } from "@/lib/api";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { formatArabicDate, formatPhone, formatTime } from "@/lib/format";
const STATUS_META = {
    pending: { label: "جديد", className: "border-gold/40 bg-gold/15 text-brass" },
    confirmed: { label: "مؤكد", className: "border-olive/35 bg-olive/10 text-olive" },
    cancelled: { label: "ملغي", className: "border-clay/35 bg-clay/10 text-clay" },
};
const TABS = [
    { id: "all", label: "الكل" },
    { id: "pending", label: "جديد" },
    { id: "confirmed", label: "مؤكد" },
    { id: "cancelled", label: "ملغي" },
];
function todayIso() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Cairo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}
export function AdminDashboard() {
    const router = useRouter();
    const [reservations, setReservations] = useState([]);
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [tab, setTab] = useState("all");
    const [busyId, setBusyId] = useState(null);
    const load = useCallback(async () => {
        setError("");
        try {
            const response = await fetch(`${API_URL}/api/admin/reservations`, { credentials: "include", cache: "no-store" });
            if (response.status === 401) {
                router.refresh();
                return;
            }
            const payload = await response.json();
            if (!response.ok || !payload.ok) {
                setError(payload?.error ?? "مش قادر أجيب الحجوزات.");
                return;
            }
            setReservations(payload.reservations);
            setStats(payload.stats);
        }
        catch {
            setError("مفيش اتصال بالسيرفر.");
        }
        finally {
            setLoading(false);
        }
    }, [router]);
    useEffect(() => {
        load();
    }, [load]);
    async function updateStatus(id, status) {
        setBusyId(id);
        try {
            const response = await fetch(`${API_URL}/api/admin/reservations/${id}`, { credentials: "include",
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status }),
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok || !payload.ok) {
                setError(payload?.error ?? "مش قادر أحدّث الحجز.");
                return;
            }
            await load();
        }
        catch {
            setError("مفيش اتصال بالسيرفر.");
        }
        finally {
            setBusyId(null);
        }
    }
    const sorted = useMemo(() => {
        const today = todayIso();
        return [...reservations].sort((a, b) => {
            const aUpcoming = a.date >= today;
            const bUpcoming = b.date >= today;
            if (aUpcoming !== bUpcoming)
                return aUpcoming ? -1 : 1;
            const aKey = `${a.date} ${a.time}`;
            const bKey = `${b.date} ${b.time}`;
            return aUpcoming ? aKey.localeCompare(bKey) : bKey.localeCompare(aKey);
        });
    }, [reservations]);
    const visible = useMemo(() => (tab === "all" ? sorted : sorted.filter((row) => row.status === tab)), [sorted, tab]);
    const statCards = [
        { label: "إجمالي الحجوزات", value: stats?.total ?? 0, tone: "text-espresso" },
        { label: "حجوزات النهاردة", value: stats?.today ?? 0, tone: "text-brass" },
        { label: "في انتظار التأكيد", value: stats?.pending ?? 0, tone: "text-clay" },
        { label: "ضيوف قادمين", value: stats?.upcomingGuests ?? 0, tone: "text-olive" },
    ];
    return (<div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl text-espresso sm:text-2xl">الحجوزات</h2>
          <p className="mt-1 text-sm text-espresso/55">
            كل الحجوزات اللي جاية من الموقع، من غير ما تحتاج تفتح حاجة تانية.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={load} className="btn-outline px-4 py-2 text-sm">
            تحديث
          </button>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((card) => (<div key={card.label} className="rounded-2xl border border-espresso/10 bg-surface p-4 shadow-card">
            <p className="text-xs font-semibold text-espresso/50">{card.label}</p>
            <p className={`num mt-2 text-3xl font-bold ${card.tone}`}>{card.value}</p>
          </div>))}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-2">
        {TABS.map((item) => {
            const count = item.id === "all"
                ? reservations.length
                : reservations.filter((row) => row.status === item.id).length;
            return (<button key={item.id} type="button" onClick={() => setTab(item.id)} aria-pressed={tab === item.id} className={`rounded-full border px-4 py-2 text-sm font-semibold transition ${tab === item.id
                    ? "border-espresso bg-espresso text-cream"
                    : "border-espresso/15 bg-surface text-espresso/70 hover:border-espresso/35"}`}>
              {item.label}
              <span className="num ms-2 text-[0.7rem] opacity-70">{count}</span>
            </button>);
        })}
      </div>

      {error ? (<p className="mt-5 rounded-2xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm font-semibold text-clay">
          {error}
        </p>) : null}

      {loading ? (<div className="mt-6 space-y-3">
          {[0, 1, 2].map((index) => (<div key={index} className="h-20 animate-pulse rounded-2xl bg-sand/60"/>))}
        </div>) : visible.length === 0 ? (<div className="mt-6 rounded-3xl border border-dashed border-espresso/20 bg-surface/60 px-6 py-14 text-center">
          <p className="font-heading text-lg text-espresso">مفيش حجوزات هنا</p>
          <p className="mt-2 text-sm text-espresso/55">أول ما حد يحجز من الموقع هيظهر هنا فورًا.</p>
        </div>) : (<>
          {/* موبايل */}
          <ul className="mt-6 space-y-3 md:hidden">
            {visible.map((row) => {
                const meta = STATUS_META[row.status];
                return (<li key={row.id} className="rounded-2xl border border-espresso/10 bg-surface p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-espresso">{row.name}</p>
                      <a href={`tel:${row.phone}`} className="num text-sm text-espresso/60">
                        {formatPhone(row.phone)}
                      </a>
                    </div>
                    <span className={`badge ${meta.className}`}>{meta.label}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-espresso/65">
                    <span>{formatArabicDate(row.date)}</span>
                    <span className="num">{formatTime(row.time)}</span>
                    <span className="num">{row.partySize} أفراد</span>
                    <span className="num text-espresso/40">{row.ref}</span>
                  </div>
                  {row.notes ? <p className="mt-2 text-xs text-espresso/55">📝 {row.notes}</p> : null}
                  <div className="mt-3 flex gap-2">
                    {row.status !== "confirmed" ? (<button type="button" onClick={() => updateStatus(row.id, "confirmed")} disabled={busyId === row.id} className="flex-1 rounded-full bg-olive px-3 py-2 text-xs font-bold text-espresso disabled:opacity-60">
                        تأكيد
                      </button>) : null}
                    {row.status !== "cancelled" ? (<button type="button" onClick={() => updateStatus(row.id, "cancelled")} disabled={busyId === row.id} className="flex-1 rounded-full border border-clay/40 px-3 py-2 text-xs font-bold text-clay disabled:opacity-60">
                        إلغاء
                      </button>) : (<button type="button" onClick={() => updateStatus(row.id, "pending")} disabled={busyId === row.id} className="flex-1 rounded-full border border-espresso/20 px-3 py-2 text-xs font-bold text-espresso/70 disabled:opacity-60">
                        استرجاع
                      </button>)}
                  </div>
                </li>);
            })}
          </ul>

          {/* ديسكتوب */}
          <div className="mt-6 hidden overflow-hidden rounded-3xl border border-espresso/10 bg-surface shadow-card md:block">
            <table className="w-full text-right text-sm">
              <thead className="bg-sand/60 text-xs uppercase text-espresso/50">
                <tr>
                  <th className="px-4 py-3 font-semibold">الاسم</th>
                  <th className="px-4 py-3 font-semibold">الموبايل</th>
                  <th className="px-4 py-3 font-semibold">اليوم</th>
                  <th className="px-4 py-3 font-semibold">الميعاد</th>
                  <th className="px-4 py-3 font-semibold">الأفراد</th>
                  <th className="px-4 py-3 font-semibold">الحالة</th>
                  <th className="px-4 py-3 font-semibold">إجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso/10">
                {visible.map((row) => {
                const meta = STATUS_META[row.status];
                return (<tr key={row.id} className="align-middle hover:bg-sand/25">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-espresso">{row.name}</p>
                        <p className="num text-xs text-espresso/40">{row.ref}</p>
                        {row.notes ? (<p className="mt-1 max-w-[16rem] truncate text-xs text-espresso/50" title={row.notes}>
                            {row.notes}
                          </p>) : null}
                      </td>
                      <td className="num px-4 py-3 text-espresso/70">{formatPhone(row.phone)}</td>
                      <td className="px-4 py-3 text-espresso/70">{formatArabicDate(row.date)}</td>
                      <td className="num px-4 py-3 text-espresso/70">{formatTime(row.time)}</td>
                      <td className="num px-4 py-3 text-espresso/70">{row.partySize}</td>
                      <td className="px-4 py-3">
                        <span className={`badge ${meta.className}`}>{meta.label}</span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {row.status !== "confirmed" ? (<button type="button" onClick={() => updateStatus(row.id, "confirmed")} disabled={busyId === row.id} className="rounded-full bg-olive/90 px-3 py-1.5 text-xs font-bold text-espresso transition hover:bg-olive disabled:opacity-60">
                              تأكيد
                            </button>) : null}
                          {row.status !== "cancelled" ? (<button type="button" onClick={() => updateStatus(row.id, "cancelled")} disabled={busyId === row.id} className="rounded-full border border-clay/40 px-3 py-1.5 text-xs font-bold text-clay transition hover:bg-clay/10 disabled:opacity-60">
                              إلغاء
                            </button>) : (<button type="button" onClick={() => updateStatus(row.id, "pending")} disabled={busyId === row.id} className="rounded-full border border-espresso/20 px-3 py-1.5 text-xs font-bold text-espresso/70 transition hover:bg-espresso/5 disabled:opacity-60">
                              استرجاع
                            </button>)}
                        </div>
                      </td>
                    </tr>);
            })}
              </tbody>
            </table>
          </div>
        </>)}
    </div>);
}
