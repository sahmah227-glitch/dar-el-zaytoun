"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSettings } from "@/components/SettingsProvider";
import { CartLink } from "@/components/CartLink";
const links = [
    { href: "/", label: "الرئيسية" },
    { href: "/menu", label: "المنيو" },
    { href: "/reserve", label: "الحجز" },
    { href: "/contact", label: "تواصل" },
];
function Emblem({ className }) {
    return (<svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <path d="M12 20.5c0-5.2 3.3-8.7 7.8-9.5-.9 5.4-4 8.7-7.8 9.5Z" fill="currentColor"/>
      <path d="M12 20.5c0-5.2-3.3-8.7-7.8-9.5.9 5.4 4 8.7 7.8 9.5Z" fill="currentColor" opacity="0.6"/>
      <path d="M12 20.5V9.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
      <circle cx="12" cy="6.6" r="1.7" fill="currentColor"/>
    </svg>);
}
export function SiteHeader() {
    const restaurant = useSettings();
    const pathname = usePathname();
    const [scrolled, setScrolled] = useState(false);
    const [open, setOpen] = useState(false);
    const isHome = pathname === "/";
    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);
    useEffect(() => {
        setOpen(false);
    }, [pathname]);
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);
    const transparent = isHome && !scrolled && !open;
    return (<header className={`fixed inset-x-0 top-0 z-50 transition duration-500 ${transparent
            ? "bg-gradient-to-b from-cream via-cream/70 to-transparent pb-8"
            : "border-b border-espresso/10 bg-cream/95 shadow-[0_10px_30px_-24px_rgba(0,0,0,0.85)] backdrop-blur-md"}`}>
      <div className={`shell flex items-center justify-between gap-4 transition-[height] duration-500 ${scrolled ? "h-14 sm:h-16" : "h-16 sm:h-20"}`}>
        <Link href="/" aria-label={`${restaurant.nameAr} — الرئيسية`} className={`flex items-center gap-3 transition ${transparent ? "text-espresso" : "text-espresso"}`}>
          <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border sm:h-11 sm:w-11 ${transparent ? "border-espresso/35 text-gold" : "border-brass/35 text-brass"}`}>
            <Emblem className="h-6 w-6"/>
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg sm:text-[1.4rem]">{restaurant.nameAr}</span>
            <span className={`block font-latin text-[0.58rem] uppercase tracking-[0.32em] ${transparent ? "text-espresso/60" : "text-brass"}`}>
              {restaurant.nameEn}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="التنقل الرئيسي">
          {links.map((link) => {
            const active = pathname === link.href;
            return (<Link key={link.href} href={link.href} className={`relative rounded-full px-4 py-2 text-sm font-semibold transition ${transparent
                    ? active
                        ? "text-gold"
                        : "text-espresso/80 hover:text-espresso"
                    : active
                        ? "text-espresso"
                        : "text-espresso/65 hover:text-espresso"}`}>
                {link.label}
                <span className={`absolute inset-x-4 -bottom-0.5 h-px origin-center bg-gold transition-transform duration-300 ${active ? "scale-x-100" : "scale-x-0"}`}/>
              </Link>);
        })}
        </nav>

        <div className="flex items-center gap-2">
          <a href={`tel:${restaurant.phone.tel}`} className={`hidden items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition lg:inline-flex ${transparent ? "text-espresso/85 hover:text-espresso" : "text-espresso/70 hover:text-espresso"}`}>
            <span className="num">{restaurant.phone.display}</span>
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M6.6 3.5h2.2l1.4 3.6-1.8 1.3a11.5 11.5 0 0 0 5.2 5.2l1.3-1.8 3.6 1.4v2.2c0 1.2-1 2.2-2.2 2.2A15.6 15.6 0 0 1 4.4 5.7c0-1.2 1-2.2 2.2-2.2Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round"/>
            </svg>
          </a>

          <CartLink transparent={transparent} />

          <Link href="/reserve" className={`hidden rounded-full px-5 py-2.5 text-sm font-bold transition sm:inline-flex ${transparent
            ? "bg-gold text-espresso hover:bg-[#d6b03a]"
            : "bg-espresso text-cream hover:bg-bark"}`}>
            احجز طاولة
          </Link>

          <button type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "اقفل القائمة" : "افتح القائمة"} className={`grid h-11 w-11 place-items-center rounded-full border transition md:hidden ${transparent ? "border-espresso/35 text-espresso" : "border-espresso/15 text-espresso"}`}>
            <span className="relative block h-3.5 w-5">
              <span className={`absolute inset-x-0 top-0 h-0.5 rounded bg-current transition-transform duration-300 ${open ? "translate-y-[6px] rotate-45" : ""}`}/>
              <span className={`absolute inset-x-0 top-[6px] h-0.5 rounded bg-current transition-opacity duration-200 ${open ? "opacity-0" : ""}`}/>
              <span className={`absolute inset-x-0 top-[12px] h-0.5 rounded bg-current transition-transform duration-300 ${open ? "-translate-y-[6px] -rotate-45" : ""}`}/>
            </span>
          </button>
        </div>
      </div>

      <div id="mobile-menu" className={`overflow-hidden border-espresso/10 bg-cream transition-[max-height,opacity] duration-300 md:hidden ${open ? "max-h-[26rem] border-t opacity-100" : "max-h-0 opacity-0"}`}>
        <nav className="shell flex flex-col gap-1 py-4" aria-label="التنقل على الموبايل">
          {links.map((link) => (<Link key={link.href} href={link.href} className={`rounded-2xl px-4 py-3 text-base font-semibold transition ${pathname === link.href ? "bg-sand text-espresso" : "text-espresso/75 hover:bg-sand/60"}`}>
              {link.label}
            </Link>))}
          <Link href="/reserve" className="btn-gold mt-2 w-full">
            احجز طاولة
          </Link>
          <a href={`tel:${restaurant.phone.tel}`} className="btn-outline mt-1 w-full">
            <span className="num">{restaurant.phone.display}</span>
          </a>
        </nav>
      </div>
    </header>);
}
