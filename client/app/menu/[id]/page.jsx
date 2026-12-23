import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DishCard } from "@/components/DishCard";
import { MobileReserveBar } from "@/components/MobileReserveBar";
import { categoryName } from "@/data/restaurant";
import { fetchDish, fetchDishes } from "@/lib/api";
import { formatPrice } from "@/lib/format";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
    const { id } = await params;
    const dish = await fetchDish(id);
    if (!dish)
        return { title: "الطبق مش موجود" };
    return {
        title: `${dish.name} — ${dish.nameAr}`,
        description: dish.description,
    };
}
export default async function DishPage({ params }) {
    const { id } = await params;
    const dish = await fetchDish(id);
    if (!dish)
        notFound();
    const related = (await fetchDishes())
        .filter((item) => item.category === dish.category && item.id !== dish.id)
        .slice(0, 3);
    return (<div className="pb-28 pt-24 sm:pb-8 sm:pt-32">
      <div className="shell">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-espresso/50" aria-label="مسار التنقل">
          <Link href="/menu" className="transition hover:text-espresso">المنيو</Link>
          <span>/</span>
          <Link href={`/menu#${dish.category}`} className="transition hover:text-espresso">
            {categoryName(dish.category)}
          </Link>
          <span>/</span>
          <span className="text-espresso/70">{dish.nameAr}</span>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-soft">
            <Image src={dish.image} alt={`${dish.nameAr} — ${dish.name}`} fill priority sizes="(max-width: 1024px) 92vw, 50vw" className="object-cover"/>
            {dish.tags.length > 0 ? (<div className="absolute start-4 top-4 flex flex-wrap gap-2">
                {dish.tags.map((tag) => (<span key={tag} className="badge border-white/50 bg-surface/85 text-espresso backdrop-blur">
                    {tag}
                  </span>))}
              </div>) : null}
          </div>

          <div className="lg:pt-4">
            <p className="text-sm font-semibold text-brass">{categoryName(dish.category)}</p>
            <h1 className="mt-2 font-heading text-4xl font-black leading-tight text-espresso sm:text-5xl">
              {dish.nameAr}
            </h1>
            <p className="mt-2 font-latin text-sm tracking-[0.22em] text-brass/90">{dish.name}</p>

            <p className="mt-6 text-base leading-relaxed text-espresso/70">{dish.description}</p>

            <div className="mt-7 flex items-center gap-4 border-y border-espresso/10 py-5">
              <span className="num text-3xl font-bold text-bark">{formatPrice(dish.price)}</span>
              <span className="text-xs text-espresso/45">شامل الخدمة</span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/reserve" className="btn-gold">احجز طاولة</Link>
              <Link href="/menu" className="btn-outline">رجوع للمنيو</Link>
            </div>

            <ul className="mt-8 space-y-2 text-sm text-espresso/60">
              <li>· بيتحضّر بعد الأوردر، مش قبلها.</li>
              <li>· لو عندك حساسية من حاجة، قولّنا وانت بتحجز.</li>
              <li>· الأطباق اللي عليها «على الفحم» بتاخد وقت أطول شوية — بتستاهل.</li>
            </ul>
          </div>
        </div>

        {related.length > 0 ? (<section className="mt-16">
            <div className="flex items-end justify-between gap-4 border-b border-espresso/10 pb-4">
              <h2 className="text-2xl text-espresso">أطباق تانية من {categoryName(dish.category)}</h2>
              <Link href={`/menu#${dish.category}`} className="text-sm font-semibold text-brass">
                كل القسم
              </Link>
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (<DishCard key={item.id} dish={item}/>))}
            </div>
          </section>) : null}
      </div>
      <MobileReserveBar />
    </div>);
}
