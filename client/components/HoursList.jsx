import { hoursGroups } from "@/data/restaurant";
import { formatTime } from "@/lib/format";
export function HoursList({ tone = "dark", groups = hoursGroups }) {
    const isLight = tone === "light";
    return (<ul className="space-y-3">
      {groups.map((group) => (<li key={group.label} className={`flex items-center justify-between gap-4 rounded-2xl px-4 py-3 text-sm ${isLight ? "bg-espresso/5 text-espresso/80" : "bg-sand/60 text-espresso/80"}`}>
          <span className={isLight ? "text-espresso" : "font-semibold text-espresso"}>{group.label}</span>
          <span className="num shrink-0 text-sm">
            {formatTime(group.open)} – {formatTime(group.close)}
          </span>
        </li>))}
    </ul>);
}
