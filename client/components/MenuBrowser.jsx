"use client";
import { useMemo, useState } from "react";
import { DishCard } from "@/components/DishCard";
export function MenuBrowser({ dishes, categories }) {
    const [query, setQuery] = useState("");
    const [active, setActive] = useState("all");
    const counts = useMemo(() => {
        const map = { all: dishes.length };
        for (const category of categories) {
            map[category.id] = dishes.filter((dish) => dish.category === category.id).length;
        }
        return map;
    }, [dishes, categories]);
    const filtered = useMemo(() => {
        const term = query.trim().toLowerCase();
        return dishes.filter((dish) => {
            if (active !== "all" && dish.category !== active)
                return false;
            if (!term)
                return true;
            const haystack = [dish.name, dish.nameAr, dish.description, ...dish.tags].join(" ").toLowerCase();
            return haystack.includes(term);
        });
    }, [dishes, active, query]);
    const grouped = useMemo(() => categories
        .map((category) => ({
        category,
        items: filtered.filter((dish) => dish.category === category.id),
    }))
        .filter((group) => group.items.length > 0), [categories, filtered]);
    const showGroups = active === "all" && query.trim() === "";
    return (<div>
      <div className="sticky top-16 z-30 -mx-5 border-b border-espresso/10 bg-cream/95 px-5 py-4 backdrop-blur sm:top-20 sm:mx-0 sm:rounded-3xl sm:border sm:px-5 sm:shadow-[0_18px_40px_-32px_rgba(36,22,16,0.5)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div role="search" className="relative w-full sm:max-w-xs">
            <span className="pointer-events-none absolute inset-y-0 start-4 grid place-items-center text-espresso/40">
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.6"/>
                <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/>
              </svg>
            </span>
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="دوّر على طبق… كشري، كفتة، أم علي" aria-label="ابحث في المنيو" className="field ps-11 pe-10 text-sm"/>
            {query ? (<button type="button" onClick={() => setQuery("")} aria-label="امسح البحث" className="absolute inset-y-0 end-3 grid place-items-center px-1 text-espresso/40 transition hover:text-espresso">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" aria-hidden="true">
                  <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>
                </svg>
              </button>) : null}
          </div>

          <p role="status" aria-live="polite" className="text-xs font-semibold text-espresso/55 sm:text-sm">
            <span className="num">{filtered.length}</span> طبق
          </p>
        </div>

        <div role="group" aria-label="تصفية حسب القسم" className="mt-3 flex flex-wrap gap-2 pb-1">
          <button type="button" onClick={() => setActive("all")} aria-pressed={active === "all"} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${active === "all"
            ? "border-espresso bg-espresso text-cream"
            : "border-espresso/15 bg-surface text-espresso/70 hover:border-espresso/35 hover:text-espresso"}`}>
            الكل
            <span className="num ms-2 text-[0.7rem] opacity-70">{counts.all}</span>
          </button>
          {categories.map((category) => (<button key={category.id} type="button" onClick={() => setActive(category.id)} aria-pressed={active === category.id} className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${active === category.id
                ? "border-espresso bg-espresso text-cream"
                : "border-espresso/15 bg-surface text-espresso/70 hover:border-espresso/35 hover:text-espresso"}`}>
              {category.name}
              <span className="num ms-2 text-[0.7rem] opacity-70">{counts[category.id]}</span>
            </button>))}
        </div>
      </div>

      {filtered.length === 0 ? (<div className="mt-12 rounded-3xl border border-dashed border-espresso/20 bg-surface/60 px-6 py-14 text-center">
          <p className="font-heading text-xl text-espresso">مفيش نتايج للبحث ده</p>
          <p className="mt-2 text-sm text-espresso/60">
            جرّب كلمة تانية زي «كشري» أو «مشويات»، أو امسح البحث وشوف المنيو كله.
          </p>
          <button type="button" onClick={() => {
                setQuery("");
                setActive("all");
            }} className="btn-outline mt-6">
            اعرض المنيو كله
          </button>
        </div>) : showGroups ? (<div className="mt-12 space-y-16">
          {grouped.map((group) => (<section key={group.category.id} id={group.category.id} className="scroll-mt-40">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-espresso/10 pb-4">
                <div>
                  <h2 className="text-2xl text-espresso sm:text-3xl">{group.category.name}</h2>
                  <p className="mt-1 text-sm text-espresso/55">{group.category.note}</p>
                </div>
                <span className="num text-xs font-semibold text-brass">
                  {group.items.length} أطباق
                </span>
              </div>
              <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {group.items.map((dish) => (<DishCard key={dish.id} dish={dish}/>))}
              </div>
            </section>))}
        </div>) : (<div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dish) => (<DishCard key={dish.id} dish={dish}/>))}
        </div>)}
    </div>);
}
