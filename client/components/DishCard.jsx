import Image from "next/image";
import Link from "next/link";
import { AddToCartButton } from "@/components/AddToCartButton";

const TAG_STYLES = {
  "الأكثر طلبًا": "border-gold/40 bg-gold/15 text-brass",
  نباتي: "border-olive/30 bg-olive/10 text-olive",
  حار: "border-clay/30 bg-clay/10 text-clay",
  "على الفحم": "border-espresso/20 bg-espresso/5 text-bark",
  "يكفي شخصين": "border-brass/30 bg-brass/10 text-brass",
};

export function DishCard({ dish, priority = false }) {
  return (
    <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-espresso/10 bg-surface shadow-card transition duration-500 hover:-translate-y-1 hover:shadow-soft focus-within:-translate-y-1">
      <Link
        href={`/menu/${dish.id}`}
        aria-label={`${dish.nameAr} — تفاصيل الطبق`}
        className="absolute inset-0 z-10 rounded-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold"
      />
      <div className="relative aspect-[4/3] overflow-hidden bg-sand">
        <Image
          src={dish.image}
          alt={`${dish.nameAr} — ${dish.name}`}
          width={1200}
          height={900}
          priority={priority}
          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 45vw, 30vw"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.05]"
        />
        {dish.tags.length > 0 ? (
          <div className="absolute start-3 top-3 flex flex-wrap gap-1.5">
            {dish.tags.map((tag) => (
              <span
                key={tag}
                className={`badge backdrop-blur ${TAG_STYLES[tag] ?? "border-white/40 bg-surface/80 text-espresso"}`}
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-heading text-xl font-bold text-espresso">{dish.nameAr}</h3>
          <span className="num shrink-0 whitespace-nowrap rounded-full bg-sand px-3 py-1 text-sm font-bold text-bark">
            {dish.price} <span className="text-[0.68rem] font-semibold">ج.م</span>
          </span>
        </div>
        <p className="mt-0.5 font-latin text-xs tracking-[0.18em] text-brass/90">{dish.name}</p>
        <p className="mt-2 text-sm leading-relaxed text-espresso/65">{dish.description}</p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-brass opacity-0 transition group-hover:opacity-100">
            تفاصيل الطبق
            <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
              <path d="M14 6l-6 6 6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="relative z-20">
            <AddToCartButton dish={dish} />
          </span>
        </div>
      </div>
    </div>
  );
}
