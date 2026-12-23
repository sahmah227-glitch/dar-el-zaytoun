"use client";
import { API_URL } from "@/lib/api";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

const CATEGORIES = [
  { id: "mezze", name: "مقبلات" },
  { id: "mains", name: "رئيسي" },
  { id: "grills", name: "مشويات" },
  { id: "desserts", name: "حلويات" },
  { id: "drinks", name: "مشروبات" },
];

const EMPTY_FORM = {
  name: "",
  nameAr: "",
  category: "mezze",
  description: "",
  price: "",
  image: "/images/dishes/koshari.webp",
  tags: "",
  featured: false,
  available: true,
};

export function AdminDishes() {
  const [dishes, setDishes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const load = useCallback(async () => {
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/admin/dishes`, { credentials: "include", cache: "no-store" });
      if (response.status === 401) {
        setError("الجلسة انتهت — سجّل دخول تاني.");
        return;
      }
      const payload = await response.json();
      if (!response.ok || !payload.ok) {
        setError(payload?.error ?? "مش قادر أجيب الأطباق.");
        return;
      }
      setDishes(payload.dishes);
    } catch {
      setError("مفيش اتصال بالسيرفر.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function openCreate() {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEdit(dish) {
    setForm({
      name: dish.name,
      nameAr: dish.nameAr,
      category: dish.category,
      description: dish.description,
      price: String(dish.price),
      image: dish.image,
      tags: dish.tags.join("، "),
      featured: dish.featured,
      available: dish.available,
    });
    setEditingId(dish.id);
    setFieldErrors({});
    setFormOpen(true);
  }

  async function save(event) {
    event.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setError("");
    setNotice("");

    const payload = {
      ...form,
      price: Number(form.price),
      tags: form.tags
        .split(/[,،]/)
        .map((tag) => tag.trim())
        .filter(Boolean),
    };

    try {
      const response = await fetch(editingId ? `/api/admin/dishes/${editingId}` : "/api/admin/dishes", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.ok) {
        if (result?.fieldErrors) setFieldErrors(result.fieldErrors);
        setError(result?.error ?? "مش قادر أحفظ الطبق.");
        return;
      }

      setNotice(editingId ? "تم تعديل الطبق." : "تم إضافة الطبق.");
      setFormOpen(false);
      setEditingId(null);
      await load();
    } catch {
      setError("مفيش اتصال بالسيرفر.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailable(dish) {
    setError("");
    try {
      const response = await fetch(`${API_URL}/api/admin/dishes/${dish.id}`, { credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available: !dish.available }),
      });
      if (!response.ok) {
        setError("مش قادر أغيّر حالة الطبق.");
        return;
      }
      await load();
    } catch {
      setError("مفيش اتصال بالسيرفر.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl text-espresso sm:text-2xl">الأطباق</h2>
          <p className="mt-1 text-sm text-espresso/55">
            <span className="num">{dishes.length}</span> طبق في المنيو — أي تعديل هنا بيظهر على الموقع فورًا.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-gold px-4 py-2 text-sm">
          إضافة طبق
        </button>
      </div>

      {error ? (
        <p className="mt-4 rounded-2xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm font-semibold text-clay">{error}</p>
      ) : null}
      {notice ? (
        <p className="mt-4 rounded-2xl border border-olive/30 bg-olive/5 px-4 py-3 text-sm font-semibold text-olive">{notice}</p>
      ) : null}

      {formOpen ? (
        <form onSubmit={save} className="mt-5 rounded-3xl border border-espresso/10 bg-surface p-5 shadow-card sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg text-espresso">{editingId ? "تعديل طبق" : "طبق جديد"}</h3>
            <button type="button" onClick={() => setFormOpen(false)} className="text-sm text-espresso/50 hover:text-espresso">
              إلغاء
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="dish-name">الاسم بالإنجليزي</label>
              <input
                id="dish-name"
                className={`field ${fieldErrors.name ? "field-error" : ""}`}
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                placeholder="Koshari"
              />
              {fieldErrors.name ? <p className="mt-1 text-xs font-semibold text-clay">{fieldErrors.name}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="dish-name-ar">الاسم بالعربي</label>
              <input
                id="dish-name-ar"
                className={`field ${fieldErrors.nameAr ? "field-error" : ""}`}
                value={form.nameAr}
                onChange={(event) => setForm({ ...form, nameAr: event.target.value })}
                placeholder="كشري"
              />
              {fieldErrors.nameAr ? <p className="mt-1 text-xs font-semibold text-clay">{fieldErrors.nameAr}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="dish-category">القسم</label>
              <select
                id="dish-category"
                className="field"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
              >
                {CATEGORIES.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label" htmlFor="dish-price">السعر (ج.م)</label>
              <input
                id="dish-price"
                type="number"
                inputMode="numeric"
                className={`field num ${fieldErrors.price ? "field-error" : ""}`}
                value={form.price}
                onChange={(event) => setForm({ ...form, price: event.target.value })}
                placeholder="70"
              />
              {fieldErrors.price ? <p className="mt-1 text-xs font-semibold text-clay">{fieldErrors.price}</p> : null}
            </div>

            <div className="sm:col-span-2">
              <label className="label" htmlFor="dish-desc">الوصف</label>
              <textarea
                id="dish-desc"
                rows={3}
                className={`field resize-none ${fieldErrors.description ? "field-error" : ""}`}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
                placeholder="أرز ومكرونة وعدس وحمص، صلصة وشنينة وبصل مقرمش على الوش."
              />
              {fieldErrors.description ? <p className="mt-1 text-xs font-semibold text-clay">{fieldErrors.description}</p> : null}
            </div>

            <div>
              <label className="label" htmlFor="dish-image">مسار الصورة</label>
              <input
                id="dish-image"
                className={`field ${fieldErrors.image ? "field-error" : ""}`}
                value={form.image}
                onChange={(event) => setForm({ ...form, image: event.target.value })}
                placeholder="/images/dishes/koshari.webp"
                dir="ltr"
              />
              {fieldErrors.image ? <p className="mt-1 text-xs font-semibold text-clay">{fieldErrors.image}</p> : null}
              <div className="mt-3 flex items-center gap-3">
                <span className="relative h-14 w-20 overflow-hidden rounded-xl bg-sand">
                  {/* معاينة سريعة للصورة */}
                  <Image src={form.image || "/images/dishes/koshari.webp"} alt="" fill sizes="80px" className="object-cover" />
                </span>
                <span className="text-xs text-espresso/45">معاينة الصورة</span>
              </div>
            </div>

            <div>
              <label className="label" htmlFor="dish-tags">وسوم (مفصولة بفاصلة)</label>
              <input
                id="dish-tags"
                className="field"
                value={form.tags}
                onChange={(event) => setForm({ ...form, tags: event.target.value })}
                placeholder="على الفحم، الأكثر طلبًا"
              />
              {fieldErrors.tags ? <p className="mt-1 text-xs font-semibold text-clay">{fieldErrors.tags}</p> : null}

              <div className="mt-4 flex flex-wrap items-center gap-5 text-sm">
                <label className="flex items-center gap-2 font-semibold text-espresso/70">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(event) => setForm({ ...form, featured: event.target.checked })}
                    className="h-4 w-4 accent-[#5C6B3C]"
                  />
                  يظهر في الرئيسية
                </label>
                <label className="flex items-center gap-2 font-semibold text-espresso/70">
                  <input
                    type="checkbox"
                    checked={form.available}
                    onChange={(event) => setForm({ ...form, available: event.target.checked })}
                    className="h-4 w-4 accent-[#5C6B3C]"
                  />
                  متاح في المنيو
                </label>
              </div>
            </div>
          </div>

          <button type="submit" disabled={saving} className="btn-dark mt-6 disabled:opacity-60">
            {saving ? "بنحفظ…" : editingId ? "حفظ التعديل" : "إضافة الطبق"}
          </button>
        </form>
      ) : null}

      {loading ? (
        <div className="mt-5 space-y-3">
          {[0, 1, 2].map((index) => (
            <div key={index} className="h-16 animate-pulse rounded-2xl bg-sand/60" />
          ))}
        </div>
      ) : (
        <ul className="mt-5 space-y-3">
          {dishes.map((dish) => (
            <li
              key={dish.id}
              className="flex flex-wrap items-center gap-4 rounded-2xl border border-espresso/10 bg-surface p-3 shadow-card"
            >
              <span className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-sand">
                <Image src={dish.image} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <div className="min-w-[9rem] flex-1">
                <p className="font-latin text-lg font-semibold text-espresso">{dish.name}</p>
                <p className="text-xs text-brass">{dish.nameAr}</p>
              </div>
              <div className="text-xs text-espresso/55">
                {CATEGORIES.find((category) => category.id === dish.category)?.name ?? dish.category}
              </div>
              <div className="num text-sm font-bold text-bark">{dish.price} ج.م</div>
              <div className="flex items-center gap-2">
                {dish.featured ? <span className="badge border-gold/40 bg-gold/15 text-brass">مميز</span> : null}
                <span className={`badge ${dish.available ? "border-olive/35 bg-olive/10 text-olive" : "border-espresso/20 bg-espresso/5 text-espresso/50"}`}>
                  {dish.available ? "ظاهر" : "مخفي"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => openEdit(dish)} className="rounded-full border border-espresso/20 px-3 py-1.5 text-xs font-bold text-espresso/75 hover:bg-espresso/5">
                  تعديل
                </button>
                <button
                  type="button"
                  onClick={() => toggleAvailable(dish)}
                  className="rounded-full border border-espresso/20 px-3 py-1.5 text-xs font-bold text-espresso/75 hover:bg-espresso/5"
                >
                  {dish.available ? "إخفاء" : "إظهار"}
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
