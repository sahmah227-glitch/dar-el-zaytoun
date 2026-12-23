import Link from "next/link";
import { HoursList } from "@/components/HoursList";
import { ReservationForm } from "@/components/ReservationForm";
import { fetchSettings } from "@/lib/settings";
import { cairoToday, slotsByWeekday } from "@/lib/hours";
import { addDays } from "@/lib/validation";
import { PickedDishes } from "@/components/PickedDishes";
export const dynamic = "force-dynamic";
export const metadata = {
    title: "حجز طاولة",
    description: "احجز طاولتك في دار الزيتون في دقيقة واحدة — اختار اليوم والميعاد وعدد الأفراد.",
};
export default async function ReservePage() {
    const restaurant = await fetchSettings();
    const today = cairoToday();
    const maxDate = addDays(today, restaurant.reservation.windowDays);
    const slots = slotsByWeekday();
    return (<div className="pb-28 pt-24 sm:pb-6 sm:pt-32">
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14">
          <div>
            <header className="max-w-xl">
              <p className="eyebrow-ar">الحجز</p>
              <h1 className="mt-2 text-4xl text-espresso sm:text-5xl">احجز طاولتك</h1>
              <p className="mt-4 text-base leading-relaxed text-espresso/65">
                اختار اليوم والميعاد وعدد الأفراد، وسيب باقي الحكاية علينا. الحجز مجاني وبيتأكد بمكالمة
                تليفون.
              </p>
            </header>

            <div className="mt-8">
              <ReservationForm slotsByWeekday={slots} minDate={today} maxDate={maxDate} maxPartySize={restaurant.reservation.maxPartySize} phoneDisplay={restaurant.phone.display}/>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <PickedDishes />
            <div className="card p-6">
              <h2 className="text-lg text-espresso">مواعيد العمل</h2>
              <div className="mt-4">
                <HoursList groups={restaurant.hours} />
              </div>
              <div className="hairline my-5"/>
              <p className="text-xs font-semibold text-espresso/45">العنوان</p>
              <p className="mt-1 text-sm text-espresso/70">{restaurant.address.full}</p>
              <p className="mt-3 text-xs font-semibold text-espresso/45">التليفون</p>
              <a href={`tel:${restaurant.phone.tel}`} className="num mt-1 block text-sm text-espresso/70">
                {restaurant.phone.display}
              </a>
            </div>

            <div className="rounded-3xl bg-surface p-6 text-espresso">
              <h2 className="text-lg text-espresso">قبل ما تحجز</h2>
              <ul className="mt-4 space-y-3 text-sm leading-relaxed text-espresso/70">
                {restaurant.policies.map((policy) => (<li key={policy.slice(0, 20)} className="flex gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold"/>
                    <span>{policy}</span>
                  </li>))}
              </ul>
            </div>
            <Link href="/contact" className="group relative block overflow-hidden rounded-3xl border border-espresso/10 bg-panel shadow-card">
              <img src="/images/site/map.webp" alt="موقع الفرع على الخريطة" className="h-40 w-full object-cover opacity-80 transition duration-500 group-hover:opacity-100"/>
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-[#0C0B0A] to-transparent p-4 pt-10">
                <span className="text-sm font-semibold text-espresso">مكاننا على الخريطة</span>
                <span className="text-xs font-semibold text-brass">شوف الاتجاهات</span>
              </div>
            </Link>
          </aside>
        </div>
      </div>
    </div>);
}
