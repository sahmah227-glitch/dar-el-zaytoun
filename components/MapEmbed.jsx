"use client";
import { useState } from "react";
/**
 * خريطة جوجل مع بديل مصمم: لحد ما الخريطة تحمّل بنعرض كارت العنوان،
 * فالمكان عمره ما يبان فاضي (خصوصًا على النت البطيء والموبايل).
 */
export function MapEmbed({ src, title, address, directionsUrl, className = "" }) {
    const [loaded, setLoaded] = useState(false);
    return (<div data-map={loaded ? "loaded" : "loading"} className={`relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-sand shadow-card ${className}`}>
      <div aria-hidden={loaded} className={`absolute inset-0 grid place-items-center bg-sand px-6 text-center transition-opacity duration-500 ${loaded ? "pointer-events-none opacity-0" : "opacity-100"}`}>
        <div>
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-brass/40 text-brass">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
              <path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="12" cy="10" r="2.4" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
          </span>
          <p className="mt-4 font-heading text-lg text-espresso">{address}</p>
          <p className="mt-1 text-xs text-espresso/55">بنحمّل الخريطة… تقدر تفتح الاتجاهات على طول.</p>
          <a href={directionsUrl} target="_blank" rel="noreferrer noopener" className="btn-outline mt-4 px-4 py-2 text-xs">
            الاتجاهات على الخريطة
          </a>
        </div>
      </div>

      <iframe src={src} title={title} onLoad={() => setLoaded(true)} loading="lazy" className={`relative block h-[22rem] w-full transition-opacity duration-700 sm:h-[24rem] lg:h-full lg:min-h-[32rem] ${loaded ? "opacity-100" : "opacity-0"}`}/>
    </div>);
}
