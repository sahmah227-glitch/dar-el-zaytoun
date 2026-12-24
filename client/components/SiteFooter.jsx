"use client";
import Link from "next/link";
import { hoursGroups } from "@/data/restaurant";
import { useSettings } from "@/components/SettingsProvider";
import { formatTime } from "@/lib/format";
import { TimeRange } from "@/components/TimeRange";
const quickLinks = [
    { href: "/", label: "الرئيسية" },
    { href: "/menu", label: "المنيو" },
    { href: "/reserve", label: "حجز طاولة" },
    { href: "/track", label: "تتبّع طلب" },
    { href: "/contact", label: "تواصل معنا" },
];
export function SiteFooter() {
    const restaurant = useSettings();
    const hours = restaurant.hours ?? hoursGroups;
    return (<footer className="relative mt-14 overflow-hidden bg-panel text-espresso">
      <div className="pointer-events-none absolute -top-32 start-1/2 h-64 w-[38rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl"/>
      <div className="shell relative py-14 sm:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <p className="font-display text-3xl text-espresso">{restaurant.nameAr}</p>
            <p className="mt-1 font-latin text-[0.6rem] uppercase tracking-[0.34em] text-gold/80">
              {restaurant.nameEn}
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-espresso/65">
              {restaurant.tagline}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-bold text-espresso">روابط سريعة</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-espresso/70">
              {quickLinks.map((link) => (<li key={link.href}>
                  <Link href={link.href} className="transition hover:text-gold">
                    {link.label}
                  </Link>
                </li>))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-espresso">مواعيد العمل</h2>
            <ul className="mt-4 space-y-3 text-sm text-espresso/70">
              {hours.map((group) => (<li key={group.label}>
                  <span className="block text-espresso/90">{group.label}</span>
                  <span className="num mt-0.5 block text-espresso/60">
                    <TimeRange open={group.open} close={group.close}/>
                  </span>
                </li>))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-espresso">تواصل معنا</h2>
            <ul className="mt-4 space-y-3 text-sm text-espresso/70">
              <li className="leading-relaxed">
                {restaurant.address.line1}
                <br />
                {restaurant.address.line2}
              </li>
              <li>
                <a href={`tel:${restaurant.phone.tel}`} className="num transition hover:text-gold">
                  {restaurant.phone.display}
                </a>
              </li>
              <li>
                <a href={`tel:${restaurant.mobile.tel}`} className="num transition hover:text-gold">
                  {restaurant.mobile.display}
                </a>
              </li>
              <li>
                <a href={`mailto:${restaurant.email}`} className="transition hover:text-gold">
                  {restaurant.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-espresso/10 pt-6 text-xs text-espresso/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {restaurant.nameAr}. كل الحقوق محفوظة.
          </p>
          <div className="flex items-center gap-4">
            <span>الصور مولّدة خصيصًا للموقع.</span>
            <Link href="/admin" className="transition hover:text-espresso/80">
              لوحة الحجوزات
            </Link>
          </div>
        </div>
      </div>
    </footer>);
}
