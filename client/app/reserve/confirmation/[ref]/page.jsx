import Link from "next/link";
import { notFound } from "next/navigation";
import { fetchSettings } from "@/lib/settings";
import { fetchReservation } from "@/lib/api";
import { formatArabicDate, formatPhone, formatTime } from "@/lib/format";
import { TimeRange } from "@/components/TimeRange";
export const dynamic = "force-dynamic";
export const metadata = {
    title: "تأكيد الحجز",
    robots: { index: false, follow: false },
};
const STATUS = {
    pending: { label: "في انتظار التأكيد", className: "border-gold/40 bg-gold/15 text-brass", note: "هنكلمك على الموبايل لتأكيد الحجز." },
    confirmed: { label: "مؤكد", className: "border-olive/35 bg-olive/10 text-olive", note: "الحجز مؤكد — مستنيينك." },
    cancelled: { label: "ملغي", className: "border-clay/35 bg-clay/10 text-clay", note: "الحجز ده ملغي. تقدر تحجز من جديد في أي وقت." },
};
export default async function ConfirmationPage({ params }) {
    const restaurant = await fetchSettings();
    const { ref } = await params;
    const reservation = await fetchReservation(decodeURIComponent(ref).toUpperCase());
    if (!reservation)
        notFound();
    const status = STATUS[reservation.status];
    return (<div className="pb-28 pt-24 sm:pb-8 sm:pt-32">
      <div className="shell max-w-3xl">
        <div className="card animate-fade-up p-6 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="eyebrow-ar">تأكيد الحجز</p>
              <h1 className="mt-2 text-3xl text-espresso sm:text-4xl">شكرًا يا {reservation.name.split(" ")[0]}</h1>
              <p className="mt-2 text-sm text-espresso/60">{status.note}</p>
            </div>
            <span className={`badge ${status.className}`}>{status.label}</span>
          </div>

          <div className="mt-7 rounded-2xl border border-dashed border-brass/40 bg-sand/50 px-4 py-4 text-center">
            <p className="text-xs font-semibold text-espresso/55">كود الحجز</p>
            <p className="num mt-1 text-2xl font-bold tracking-[0.18em] text-bark">{reservation.ref}</p>
          </div>

          <dl className="mt-6 divide-y divide-espresso/10 text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-espresso/55">اليوم</dt>
              <dd className="font-semibold text-espresso">{formatArabicDate(reservation.date)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-espresso/55">الميعاد</dt>
              <dd className="num font-semibold text-espresso">{formatTime(reservation.time)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-espresso/55">عدد الأفراد</dt>
              <dd className="num font-semibold text-espresso">{reservation.partySize}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-espresso/55">الموبايل</dt>
              <dd className="num font-semibold text-espresso">{formatPhone(reservation.phone)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-espresso/55">الفرع</dt>
              <dd className="font-semibold text-espresso">{restaurant.address.full}</dd>
            </div>
            {reservation.notes ? (<div className="flex items-start justify-between gap-4 py-3">
                <dt className="text-espresso/55">ملاحظات</dt>
                <dd className="max-w-[60%] text-end font-semibold text-espresso">{reservation.notes}</dd>
              </div>) : null}
          </dl>

          <div className="mt-6 rounded-2xl bg-sand/60 px-4 py-3 text-xs leading-relaxed text-espresso/65">
            احتفظ بالكود ده. لو محتاج تعدّل أو تلغي، كلمنا على{" "}
            <a href={`tel:${restaurant.phone.tel}`} className="num font-semibold">{restaurant.phone.display}</a>{" "}
            واذكر الكود.
          </div>

          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <Link href="/reserve" className="btn-dark flex-1">احجز طاولة تانية</Link>
            <Link href="/menu" className="btn-outline flex-1">شوف المنيو</Link>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-espresso/45">
          {restaurant.nameAr} · {restaurant.address.line1} · مواعيد العمل يوميًا: {restaurant.hours?.[0] ? <TimeRange open={restaurant.hours[0].open} close={restaurant.hours[0].close}/> : "١:٠٠ م – ١:٠٠ ص"}
        </p>
      </div>
    </div>);
}
