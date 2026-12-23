import Image from "next/image";
import Link from "next/link";
import { DishCard } from "@/components/DishCard";
import { HoursList } from "@/components/HoursList";
import { MobileReserveBar } from "@/components/MobileReserveBar";
import { Reveal } from "@/components/Reveal";
import { SectionHeading } from "@/components/SectionHeading";
import { fetchSettings } from "@/lib/settings";
import { fetchDishes } from "@/lib/api";
import { formatTime } from "@/lib/format";
import { cairoNow, hoursByDay, isOpenNow, nextOpening } from "@/lib/hours";
// ISR: الصفحة بتتحدث كل دقيقة (فيها حالة "مفتوح دلوقتي")
export const revalidate = 60;
export default async function HomePage() {
    const restaurant = await fetchSettings();
    const allDishes = await fetchDishes();
    const featured = allDishes.filter((dish) => dish.featured).slice(0, 6);
    const open = isOpenNow();
    const next = nextOpening();
    const { day } = cairoNow();
    const todayHours = hoursByDay.get(day);
    return (<div className="pb-20 sm:pb-0">
      <section className="relative isolate flex min-h-[94svh] flex-col justify-end overflow-hidden">
        <Image src="/images/site/hero.webp" alt="سفرة دار الزيتون: مشويات مشكّلة ومقبلات على ترابيزة خشب" fill priority sizes="100vw" className="animate-slow-zoom object-cover"/>
        <div className="absolute inset-0 bg-gradient-to-t from-[#0C0B0A] via-[#0C0B0A]/80 to-[#0C0B0A]/45 sm:via-[#0C0B0A]/60 sm:to-[#0C0B0A]/25"/>

        <div className="shell relative z-10 pb-32 pt-32 sm:pb-40">
          <div className="max-w-2xl text-espresso">
            <span className={`badge ${open
            ? "border-olive/40 bg-olive/25 text-[#dbe6c6]"
            : "border-espresso/25 bg-[#0C0B0A]/70 text-espresso/80"} backdrop-blur`}>
              <span className={`h-1.5 w-1.5 rounded-full ${open ? "bg-[#b9d47f]" : "bg-espresso/40"}`}/>
              {open
            ? "مفتوح دلوقتي"
            : next
                ? `مقفول — بنفتح ${next.dayName} ${formatTime(next.time)}`
                : "مقفول دلوقتي"}
            </span>

            <p className="mt-6 font-latin text-[0.72rem] uppercase tracking-[0.4em] text-gold/90">
              Cairo · Maadi
            </p>
            <h1 className="mt-3 font-display text-[3.4rem] leading-[1.1] sm:text-7xl">دار الزيتون</h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-espresso/80 sm:text-lg">
              {restaurant.tagline}. مشويات على الفحم، طناجر على نار هادية، وعيش بلدي بيتخبز كل يوم.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/reserve" className="btn-gold px-8">
                احجز طاولة
              </Link>
              <Link href="/menu" className="btn-light-outline px-8">
                شوف المنيو
              </Link>
            </div>
          </div>
        </div>

        <div className="relative z-10 border-t border-espresso/10 bg-[#0C0B0A]/70 backdrop-blur-md">
          <div className="shell grid gap-4 py-5 text-espresso/80 sm:grid-cols-3 sm:gap-8">
            <div>
              <p className="text-[0.7rem] font-semibold text-espresso/50">مواعيد النهاردة</p>
              <p className="num mt-1 text-sm font-semibold text-espresso">
                {todayHours ? `${formatTime(todayHours.open)} – ${formatTime(todayHours.close)}` : "مقفول"}
              </p>
            </div>
            <div>
              <p className="text-[0.7rem] font-semibold text-espresso/50">الفرع</p>
              <p className="mt-1 text-sm font-semibold text-espresso">{restaurant.address.full}</p>
            </div>
            <div>
              <p className="text-[0.7rem] font-semibold text-espresso/50">الحجز والاستفسار</p>
              <a href={`tel:${restaurant.phone.tel}`} className="num mt-1 block text-sm font-semibold text-espresso">
                {restaurant.phone.display}
              </a>
            </div>
          </div>
        </div>
      </section>

      <section className="shell py-20 sm:py-28">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-soft">
              <Image src="/images/site/about.webp" alt="قاعة المطعم بخشب دافي ولمبات نحاسية" fill sizes="(max-width: 1024px) 92vw, 45vw" data-parallax="0.06" className="object-cover"/>
            </div>
            <div className="absolute -bottom-6 start-6 rounded-2xl border border-espresso/10 bg-cream px-5 py-4 shadow-soft">
              <p className="num font-latin text-3xl font-semibold text-brass">{allDishes.length}</p>
              <p className="text-xs font-semibold text-espresso/60">طبق في المنيو</p>
            </div>
          </Reveal>

          <div>
            <SectionHeading eyebrow="حكايتنا" title="أكل بيت مصري، بيتحضّر من الصفر كل يوم" description="مش بنستخدم خلطات جاهزة ولا مكسبات طعم. كل حاجة بتتعمل في المطبخ، بنفس الصبر اللي بتتعمل بيه في البيت."/>
            <div className="mt-6 space-y-4 text-[0.98rem] leading-relaxed text-espresso/70">
              {restaurant.story.map((paragraph) => (<p key={paragraph.slice(0, 24)}>{paragraph}</p>))}
            </div>

            <ul className="mt-8 grid gap-4 sm:grid-cols-3">
              {restaurant.features.map((feature) => (<li key={feature.title} className="rounded-2xl border border-espresso/10 bg-surface/70 p-4">
                  <p className="font-heading text-base font-semibold text-espresso">{feature.title}</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-espresso/60">{feature.body}</p>
                </li>))}
            </ul>

            <Link href="/menu" className="btn-outline mt-8">
              شوف المنيو كامل
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-sand/45 py-20 sm:py-24">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading eyebrow="الأطباق المميزة" title="حاجات لازم تجربها" description="أشهر أطباق الدار، اللي الناس بترجع عشانها."/>
            <Link href="/menu" className="btn-dark hidden sm:inline-flex">
              المنيو كامل
            </Link>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((dish, index) => (<Reveal key={dish.id} delay={index * 70} className="h-full">
                <DishCard dish={dish}/>
              </Reveal>))}
          </div>

          <Link href="/menu" className="btn-outline mt-8 w-full sm:hidden">
            المنيو كامل
          </Link>
        </div>
      </section>

      <section className="shell py-20 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading eyebrow="زورنا" title="الفرع والمواعيد"/>
            <div className="mt-8">
              <HoursList groups={restaurant.hours} />
            </div>

            <dl className="mt-6 space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sand text-brass">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                    <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5"/>
                    <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                </span>
                <div>
                  <dt className="font-semibold text-espresso">العنوان</dt>
                  <dd className="mt-0.5 text-espresso/65">
                    {restaurant.address.line1}، {restaurant.address.line2}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sand text-brass">
                  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                    <path d="M6.6 3.5h2.2l1.4 3.6-1.8 1.3a11.5 11.5 0 0 0 5.2 5.2l1.3-1.8 3.6 1.4v2.2c0 1.2-1 2.2-2.2 2.2A15.6 15.6 0 0 1 4.4 5.7c0-1.2 1-2.2 2.2-2.2Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/>
                  </svg>
                </span>
                <div>
                  <dt className="font-semibold text-espresso">التليفون</dt>
                  <dd className="num mt-0.5 text-espresso/65">{restaurant.phone.display}</dd>
                </div>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/reserve" className="btn-gold">
                احجز طاولة
              </Link>
              <a href={restaurant.address.directionsUrl} target="_blank" rel="noreferrer noopener" className="btn-outline">
                الاتجاهات على الخريطة
              </a>
            </div>
          </div>

          <Reveal className="relative overflow-hidden rounded-[2rem] bg-panel p-7 text-espresso shadow-soft sm:p-9">
            <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:radial-gradient(circle_at_1px_1px,white_1px,transparent_0)] [background-size:20px_20px]"/>
            <div className="pointer-events-none absolute -top-16 -end-10 h-48 w-48 rounded-full bg-gold/20 blur-3xl"/>
            <div className="relative flex h-full flex-col justify-between">
              <div>
                <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/40 text-gold">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
                    <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5"/>
                    <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.5"/>
                  </svg>
                </span>
                <p className="mt-5 font-latin text-[0.7rem] uppercase tracking-[0.34em] text-gold/80">
                  Cairo · Maadi
                </p>
                <p className="mt-2 font-display text-3xl leading-snug sm:text-4xl">
                  {restaurant.address.line1}
                </p>
                <p className="mt-2 text-sm text-espresso/70">{restaurant.address.line2}</p>
                <p className="mt-4 text-xs leading-relaxed text-espresso/50">
                  على بعد دقايق مشي من مترو المعادي، في شارع ٩. في انتظارك من أول اليوم.
                </p>
              </div>
              <div className="mt-7 flex flex-wrap gap-2">
                <a href={restaurant.address.directionsUrl} target="_blank" rel="noreferrer noopener" className="btn-gold px-5 py-2.5 text-sm">
                  الاتجاهات على الخريطة
                </a>
                <Link href="/contact" className="btn-light-outline px-5 py-2.5 text-sm">
                  صفحة التواصل
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="shell">
        <div className="relative overflow-hidden rounded-[2rem] bg-panel px-6 py-14 text-center text-espresso sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -top-24 start-1/2 h-64 w-[40rem] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"/>
          <div className="relative">
            <p className="font-latin text-[0.7rem] uppercase tracking-[0.4em] text-gold/80">Reserve a table</p>
            <h2 className="mt-3 font-display text-4xl sm:text-5xl">طاولتك مستنياك</h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-espresso/70 sm:text-base">
              احجز في دقيقة واحدة، وهنكلمك لتأكيد الحجز. للطلبات الكبيرة والمناسبات كلمنا على التليفون.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/reserve" className="btn-gold px-8">
                احجز طاولة
              </Link>
              <a href={`tel:${restaurant.phone.tel}`} className="btn-light-outline px-8">
                <span className="num">{restaurant.phone.display}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      <MobileReserveBar />
    </div>);
}
