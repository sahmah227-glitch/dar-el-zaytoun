"use client";
import { useEffect, useRef, useState } from "react";

const LEAFLET_JS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
const LEAFLET_CSS = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
const STATIC_MAP = "/images/site/map.webp";

/**
 * Interactive map with Leaflet and OpenStreetMap (free, no API key).
 * A static map image always renders under it, so the place never looks empty
 * even when the tiles fail to load (slow network, blocking, offline).
 */
export function MapEmbed({ lat, lng, zoom = 16, title = "خريطة الموقع", address, directionsUrl, className = "" }) {
    const hostRef = useRef(null);
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let cancelled = false;
        let map = null;
        const init = () => {
            if (cancelled || !hostRef.current || !window.L) return;
            const L = window.L;
            map = L.map(hostRef.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true })
                .setView([lat, lng], zoom);
            L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
                maxZoom: 19,
                attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            }).addTo(map);
            const icon = L.divIcon({
                className: "zaytoun-pin",
                html: '<span class="zaytoun-pin__dot"></span>',
                iconSize: [26, 26],
                iconAnchor: [13, 13],
            });
            L.marker([lat, lng], { icon, title }).addTo(map);
            map.whenReady(() => setTimeout(() => {
                if (cancelled || !map) return;
                map.invalidateSize();
                setReady(true);
            }, 300));
        };
        if (window.L) {
            init();
        }
        else {
            if (!document.querySelector(`link[href="${LEAFLET_CSS}"]`)) {
                const link = document.createElement("link");
                link.rel = "stylesheet";
                link.href = LEAFLET_CSS;
                document.head.appendChild(link);
            }
            const existing = document.querySelector(`script[src="${LEAFLET_JS}"]`);
            if (existing) {
                existing.addEventListener("load", init);
            }
            else {
                const script = document.createElement("script");
                script.src = LEAFLET_JS;
                script.async = true;
                script.onload = init;
                document.head.appendChild(script);
            }
        }
        return () => {
            cancelled = true;
            if (map) map.remove();
        };
    }, [lat, lng, zoom, title]);

    return (<div data-map={ready ? "live" : "static"} className={`relative overflow-hidden rounded-[2rem] border border-espresso/10 bg-panel shadow-card ${className}`}>
      <div className="relative aspect-[4/3] w-full">
        <img src={STATIC_MAP} alt={`خريطة ${address ?? title}`} className="absolute inset-0 h-full w-full object-cover opacity-90"/>
        <div ref={hostRef} aria-label={title} role="application" className={`absolute inset-0 z-10 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}/>
        {!ready ? (<span aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-20 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#F2542D] shadow-[0_0_0_6px_rgba(242,84,45,0.25)]">
            <span className="h-2 w-2 rounded-full bg-[#0C0B0A]"/>
          </span>) : null}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#0C0B0A] via-[#0C0B0A]/85 to-transparent p-4 pt-12">
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-espresso">{address ?? title}</p>
            {directionsUrl ? (<a href={directionsUrl} target="_blank" rel="noreferrer noopener" className="rounded-full border border-espresso/25 bg-[#0C0B0A]/70 px-4 py-2 text-xs font-semibold text-espresso backdrop-blur transition hover:border-brass/60 hover:text-brass">
                الاتجاهات على الخريطة
              </a>) : null}
          </div>
        </div>
      </div>
    </div>);
}
