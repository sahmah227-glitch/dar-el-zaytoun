"use client";
import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";

function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint ? <span className="mt-1 block text-xs text-espresso/45">{hint}</span> : null}
    </label>
  );
}

export function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/settings`, { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (active && data?.settings) setSettings(data.settings);
      })
      .catch(() => setStatus({ type: "error", message: "مش قادر أجيب الإعدادات من السيرفر." }))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  function patch(path, value) {
    setSettings((current) => {
      const next = structuredClone(current);
      const keys = path.split(".");
      let target = next;
      for (const key of keys.slice(0, -1)) target = target[key];
      target[keys[keys.length - 1]] = value;
      return next;
    });
  }

  function patchHour(index, key, value) {
    setSettings((current) => {
      const next = structuredClone(current);
      next.hours[index][key] = value;
      return next;
    });
  }

  function patchSocial(index, key, value) {
    setSettings((current) => {
      const next = structuredClone(current);
      next.social[index][key] = value;
      return next;
    });
  }

  async function save() {
    setSaving(true);
    setStatus({ type: "", message: "" });
    try {
      const response = await fetch(`${API_URL}/api/admin/settings`, {
        credentials: "include",
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nameAr: settings.nameAr,
          nameEn: settings.nameEn,
          tagline: settings.tagline,
          shortDescription: settings.shortDescription,
          phone: settings.phone,
          mobile: settings.mobile,
          email: settings.email,
          address: settings.address,
          hours: settings.hours,
          social: settings.social,
          theme: settings.theme,
          home: settings.home,
          reservation: settings.reservation,
        }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "الحفظ فشل");
      setSettings(data.settings);
      setStatus({ type: "ok", message: "اتحفظ ✓ والتغييرات ظهرت على الموقع." });
    } catch (error) {
      setStatus({ type: "error", message: error.message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-espresso/60">بجيب الإعدادات…</p>;
  if (!settings) return <p className="text-sm text-clay">{status.message || "مفيش إعدادات."}</p>;

  return (
    <div className="space-y-6">
      <div className="card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-espresso">هوية المطعم</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="الاسم بالعربي">
            <input className="field" value={settings.nameAr} onChange={(event) => patch("nameAr", event.target.value)} />
          </Field>
          <Field label="الاسم بالإنجليزي">
            <input className="field" value={settings.nameEn} onChange={(event) => patch("nameEn", event.target.value)} />
          </Field>
          <Field label="الجملة التعريفية">
            <input className="field" value={settings.tagline} onChange={(event) => patch("tagline", event.target.value)} />
          </Field>
          <Field label="وصف قصير" hint="بيظهر في السيو وأول الصفحة">
            <input className="field" value={settings.shortDescription} onChange={(event) => patch("shortDescription", event.target.value)} />
          </Field>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-espresso">التواصل والموقع</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="تليفون (للعرض)">
            <input className="field" value={settings.phone?.display ?? ""} onChange={(event) => patch("phone.display", event.target.value)} />
          </Field>
          <Field label="تليفون (رابط الاتصال)">
            <input className="field num" dir="ltr" value={settings.phone?.tel ?? ""} onChange={(event) => patch("phone.tel", event.target.value)} />
          </Field>
          <Field label="موبايل / واتساب">
            <input className="field" value={settings.mobile?.display ?? ""} onChange={(event) => patch("mobile.display", event.target.value)} />
          </Field>
          <Field label="الإيميل">
            <input className="field num" dir="ltr" value={settings.email ?? ""} onChange={(event) => patch("email", event.target.value)} />
          </Field>
          <Field label="العنوان">
            <input className="field" value={settings.address?.full ?? ""} onChange={(event) => patch("address.full", event.target.value)} />
          </Field>
          <Field label="الاتجاهات (رابط الخرايط)">
            <input className="field num" dir="ltr" value={settings.address?.directionsUrl ?? ""} onChange={(event) => patch("address.directionsUrl", event.target.value)} />
          </Field>
          <Field label="خط العرض (lat)">
            <input className="field num" dir="ltr" value={settings.address?.lat ?? ""} onChange={(event) => patch("address.lat", Number(event.target.value))} />
          </Field>
          <Field label="خط الطول (lng)">
            <input className="field num" dir="ltr" value={settings.address?.lng ?? ""} onChange={(event) => patch("address.lng", Number(event.target.value))} />
          </Field>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-espresso">مواعيد العمل</h2>
        <div className="mt-4 space-y-3">
          {settings.hours.map((group, index) => (
            <div key={index} className="grid gap-3 sm:grid-cols-3">
              <Field label="الأيام">
                <input className="field" value={group.label} onChange={(event) => patchHour(index, "label", event.target.value)} />
              </Field>
              <Field label="يفتح">
                <input className="field num" dir="ltr" value={group.open} onChange={(event) => patchHour(index, "open", event.target.value)} />
              </Field>
              <Field label="يقفل">
                <input className="field num" dir="ltr" value={group.close} onChange={(event) => patchHour(index, "close", event.target.value)} />
              </Field>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-espresso">الصفحة الرئيسية</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="عنوان الهيرو">
            <input className="field" value={settings.home?.heroTitle ?? ""} onChange={(event) => patch("home.heroTitle", event.target.value)} />
          </Field>
          <Field label="وصف الهيرو">
            <input className="field" value={settings.home?.heroSubtitle ?? ""} onChange={(event) => patch("home.heroSubtitle", event.target.value)} />
          </Field>
          <Field label="صورة الهيرو" hint="مسار داخل public، مثال /images/site/hero.webp">
            <input className="field num" dir="ltr" value={settings.home?.heroImage ?? ""} onChange={(event) => patch("home.heroImage", event.target.value)} />
          </Field>
          <Field label="صورة قسم الحكاية">
            <input className="field num" dir="ltr" value={settings.home?.aboutImage ?? ""} onChange={(event) => patch("home.aboutImage", event.target.value)} />
          </Field>
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-espresso">ألوان الموقع</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          {[
            ["background", "الخلفية"],
            ["surface", "البطاقات"],
            ["accent", "اللون المميز"],
            ["accentSoft", "لون ثانوي"],
            ["text", "النص"],
          ].map(([key, label]) => (
            <Field key={key} label={label}>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={settings.theme?.[key] ?? "#000000"}
                  onChange={(event) => patch(`theme.${key}`, event.target.value)}
                  className="h-10 w-12 cursor-pointer rounded-lg border border-espresso/15 bg-surface"
                />
                <input className="field num" dir="ltr" value={settings.theme?.[key] ?? ""} onChange={(event) => patch(`theme.${key}`, event.target.value)} />
              </div>
            </Field>
          ))}
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-espresso">السوشيال ميديا</h2>
        <div className="mt-4 space-y-3">
          {(settings.social ?? []).map((link, index) => (
            <div key={index} className="grid gap-3 sm:grid-cols-2">
              <Field label="الاسم">
                <input className="field" value={link.label ?? ""} onChange={(event) => patchSocial(index, "label", event.target.value)} />
              </Field>
              <Field label="الرابط">
                <input className="field num" dir="ltr" value={link.url ?? ""} onChange={(event) => patchSocial(index, "url", event.target.value)} />
              </Field>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5 sm:p-6">
        <h2 className="font-heading text-lg font-bold text-espresso">قواعد الحجز</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Field label="أقصى عدد أفراد">
            <input className="field num" type="number" value={settings.reservation?.maxPartySize ?? 12} onChange={(event) => patch("reservation.maxPartySize", Number(event.target.value))} />
          </Field>
          <Field label="الحجز لحد كام يوم قدام">
            <input className="field num" type="number" value={settings.reservation?.windowDays ?? 60} onChange={(event) => patch("reservation.windowDays", Number(event.target.value))} />
          </Field>
          <Field label="أقل مهلة قبل الميعاد (دقيقة)">
            <input className="field num" type="number" value={settings.reservation?.minLeadMinutes ?? 60} onChange={(event) => patch("reservation.minLeadMinutes", Number(event.target.value))} />
          </Field>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={save} disabled={saving} className="btn-gold px-6 py-3 disabled:opacity-60">
          {saving ? "بيحفظ…" : "احفظ الإعدادات"}
        </button>
        {status.message ? (
          <p className={`text-sm font-semibold ${status.type === "ok" ? "text-olive" : "text-clay"}`}>{status.message}</p>
        ) : null}
      </div>
    </div>
  );
}
