"use client";
import { API_URL } from "@/lib/api";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { resetDraft, selectDraft, updateDraft } from "@/lib/features/reservationSlice";
import { formatArabicDate, formatTime } from "@/lib/format";
import { checkReservationRules, reservationSchema } from "@/lib/validation";
export function ReservationForm({ slotsByWeekday, minDate, maxDate, maxPartySize, phoneDisplay, }) {
    const router = useRouter();
    const dispatch = useDispatch();
    const draft = useSelector(selectDraft);
    const [name, setName] = useState(draft.name);
    const [phone, setPhone] = useState(draft.phone);
    const [partySize, setPartySize] = useState(draft.partySize || "2");
    const [date, setDate] = useState("");
    const [day, setDay] = useState(draft.day);
    const [month, setMonth] = useState(draft.month);
    const [year, setYear] = useState(draft.year);
    const [dateError, setDateError] = useState("");
    const [time, setTime] = useState(draft.time);
    const [notes, setNotes] = useState(draft.notes);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [formError, setFormError] = useState("");
    const slots = useMemo(() => {
        if (!date)
            return [];
        const weekday = new Date(`${date}T12:00:00Z`).getUTCDay();
        return slotsByWeekday[weekday] ?? [];
    }, [date, slotsByWeekday]);
    const partyOptions = useMemo(() => Array.from({ length: maxPartySize }, (_, index) => index + 1), [maxPartySize]);
    const AR_MONTHS = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
    const yearOptions = useMemo(() => {
        const from = Number(minDate.slice(0, 4));
        const to = Number(maxDate.slice(0, 4));
        return Array.from({ length: Math.max(1, to - from + 1) }, (_, index) => from + index);
    }, [minDate, maxDate]);
    const dayOptions = useMemo(() => {
        const total = year && month ? new Date(Number(year), Number(month), 0).getDate() : 31;
        return Array.from({ length: total }, (_, index) => index + 1);
    }, [year, month]);
    useEffect(() => {
        dispatch(updateDraft({ name, phone, partySize, day, month, year, time, notes }));
    }, [dispatch, name, phone, partySize, day, month, year, time, notes]);

    function applyDateParts(nextDay, nextMonth, nextYear) {
        setDay(nextDay);
        setMonth(nextMonth);
        setYear(nextYear);
        setTime("");
        if (!nextDay || !nextMonth || !nextYear) {
            setDate("");
            setDateError("");
            return;
        }
        const iso = `${nextYear}-${String(nextMonth).padStart(2, "0")}-${String(nextDay).padStart(2, "0")}`;
        const probe = new Date(`${iso}T12:00:00`);
        if (Number.isNaN(probe.getTime()) || probe.getDate() !== Number(nextDay)) {
            setDate("");
            setDateError("التاريخ ده مش موجود، اختار يوم تاني.");
            return;
        }
        if (iso < minDate || iso > maxDate) {
            setDate("");
            setDateError(`الحجز متاح من ${formatArabicDate(minDate)} لـ ${formatArabicDate(maxDate)}.`);
            return;
        }
        setDateError("");
        setDate(iso);
    }
    function resetForm() {
        dispatch(resetDraft());
        setName("");
        setPhone("");
        setPartySize("2");
        setDate("");
        setDay("");
        setMonth("");
        setYear("");
        setDateError("");
        setTime("");
        setNotes("");
        setErrors({});
        setFormError("");
    }
    async function handleSubmit(event) {
        event.preventDefault();
        setFormError("");
        setErrors({});
        const parsed = reservationSchema.safeParse({ name, phone, partySize, date, time, notes });
        if (!parsed.success) {
            const nextErrors = {};
            for (const issue of parsed.error.issues) {
                const key = String(issue.path[0] ?? "form");
                if (!nextErrors[key])
                    nextErrors[key] = issue.message;
            }
            setErrors(nextErrors);
            return;
        }
        const ruleError = checkReservationRules({ date, time });
        if (ruleError) {
            setErrors({ date: ruleError });
            return;
        }
        setSubmitting(true);
        try {
            const response = await fetch(`${API_URL}/api/reservations`, { credentials: "include",
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(parsed.data),
            });
            const payload = await response.json();
            if (!response.ok || !payload.ok) {
                if (payload?.fieldErrors)
                    setErrors(payload.fieldErrors);
                if (payload?.error)
                    setFormError(payload.error);
                if (!payload?.fieldErrors && !payload?.error)
                    setFormError("حصلت مشكلة، جرب تاني.");
                return;
            }
            router.push(`/reserve/confirmation/${payload.ref}`);
        }
        catch {
            setFormError("مفيش اتصال بالسيرفر. اتأكد من النت وجرب تاني.");
        }
        finally {
            setSubmitting(false);
        }
    }
    return (<form onSubmit={handleSubmit} noValidate className="card p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">
            الاسم بالكامل
          </label>
          <input id="name" name="name" type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder="مثال: سارة أحمد" autoComplete="name" aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} className={`field ${errors.name ? "field-error" : ""}`}/>
          {errors.name ? (<p id="name-error" role="alert" className="mt-1.5 text-xs font-semibold text-clay">
              {errors.name}
            </p>) : null}
        </div>

        <div>
          <label htmlFor="phone" className="label">
            رقم الموبايل
          </label>
          <input id="phone" name="phone" type="tel" inputMode="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="01012345678" autoComplete="tel" dir="ltr" aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? "phone-error" : undefined} className={`field num text-start ${errors.phone ? "field-error" : ""}`}/>
          {errors.phone ? (<p id="phone-error" role="alert" className="mt-1.5 text-xs font-semibold text-clay">
              {errors.phone}
            </p>) : null}
        </div>

        <div>
          <label htmlFor="partySize" className="label">
            عدد الأفراد
          </label>
          <select id="partySize" name="partySize" value={partySize} onChange={(event) => setPartySize(event.target.value)} aria-invalid={Boolean(errors.partySize)} aria-describedby={errors.partySize ? "party-error" : undefined} className={`field num ${errors.partySize ? "field-error" : ""}`}>
            {partyOptions.map((count) => (<option key={count} value={count}>
                {count === 1 ? "فرد واحد" : count === 2 ? "فردين" : `${count} أفراد`}
              </option>))}
          </select>
          {errors.partySize ? (<p id="party-error" role="alert" className="mt-1.5 text-xs font-semibold text-clay">
              {errors.partySize}
            </p>) : null}
        </div>

        <div className="sm:col-span-2">
          <span className="label">تاريخ الحجز</span>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="day" className="mb-1 block text-xs text-espresso/55">اليوم</label>
              <select id="day" name="day" value={day} onChange={(event) => applyDateParts(event.target.value, month, year)} className={`field num ${dateError || errors.date ? "field-error" : ""}`}>
                <option value="">—</option>
                {dayOptions.map((value) => (<option key={value} value={value}>{value}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="month" className="mb-1 block text-xs text-espresso/55">الشهر</label>
              <select id="month" name="month" value={month} onChange={(event) => applyDateParts(day, event.target.value, year)} className={`field ${dateError || errors.date ? "field-error" : ""}`}>
                <option value="">—</option>
                {AR_MONTHS.map((label, index) => (<option key={label} value={index + 1}>{label}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="year" className="mb-1 block text-xs text-espresso/55">السنة</label>
              <select id="year" name="year" value={year} onChange={(event) => applyDateParts(day, month, event.target.value)} className={`field num ${dateError || errors.date ? "field-error" : ""}`}>
                <option value="">—</option>
                {yearOptions.map((value) => (<option key={value} value={value}>{value}</option>))}
              </select>
            </div>
          </div>
          {dateError || errors.date ? (<p id="date-error" role="alert" className="mt-1.5 text-xs font-semibold text-clay">
              {dateError || errors.date}
            </p>) : null}
        </div>
      </div>

      <div className="mt-5">
        <span id="time-label" className="label">الميعاد</span>
        {date === "" ? (<p className="rounded-2xl border border-dashed border-espresso/20 bg-sand/40 px-4 py-6 text-center text-sm text-espresso/55">
            اختار اليوم الأول عشان نشوف المواعيد المتاحة.
          </p>) : slots.length === 0 ? (<p className="rounded-2xl border border-dashed border-clay/30 bg-clay/5 px-4 py-6 text-center text-sm text-clay">
            مفيش مواعيد متاحة في اليوم ده. جرّب يوم تاني.
          </p>) : (<div role="group" aria-labelledby="time-label" aria-describedby={errors.time ? "time-error" : undefined} className={`max-h-56 overflow-y-auto rounded-2xl border p-2 ${errors.time ? "border-clay/50" : "border-espresso/10"}`}>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {slots.map((slot) => {
                const selected = time === slot;
                return (<button key={slot} type="button" onClick={() => setTime(slot)} aria-pressed={selected} className={`num rounded-xl border px-2 py-2 text-xs font-semibold transition sm:text-sm ${selected
                        ? "border-espresso bg-espresso text-cream"
                        : "border-espresso/10 bg-surface text-espresso/70 hover:border-brass/50 hover:text-espresso"}`}>
                    {formatTime(slot)}
                  </button>);
            })}
            </div>
          </div>)}
        {errors.time ? (<p id="time-error" role="alert" className="mt-1.5 text-xs font-semibold text-clay">{errors.time}</p>) : null}
      </div>

      <div className="mt-5">
        <label htmlFor="notes" className="label">
          ملاحظات <span className="font-normal text-espresso/40">(اختياري)</span>
        </label>
        <textarea id="notes" name="notes" rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} maxLength={300} placeholder="مناسبة خاصة، كرسي أطفال، حساسية من حاجة…" aria-invalid={Boolean(errors.notes)} className={`field resize-none ${errors.notes ? "field-error" : ""}`}/>
        <div className="mt-1 flex items-center justify-between">
          {errors.notes ? (<p className="text-xs font-semibold text-clay">{errors.notes}</p>) : (<span />)}
          <span className="num text-xs text-espresso/40">{notes.length}/300</span>
        </div>
      </div>

      {formError ? (<p role="alert" className="mt-4 rounded-2xl border border-clay/30 bg-clay/5 px-4 py-3 text-sm font-semibold text-clay">
          {formError}
        </p>) : null}

      <button type="submit" disabled={submitting} className="btn-gold mt-6 w-full disabled:opacity-60">
        {submitting ? "بنحفظ الحجز…" : "أكّد الحجز"}
      </button>
      <p className="mt-3 text-center text-xs text-espresso/55">
        مش هتدفع أي حاجة دلوقتي. الحجز بيتأكد بمكالمة تليفون.
      </p>
    </form>);
}
