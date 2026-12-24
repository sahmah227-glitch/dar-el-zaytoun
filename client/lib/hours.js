import { hoursGroups, restaurant } from "../data/restaurant.js";
export const toMinutes = (time) => {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
};
export const minutesToTime = (mins) => {
    const m = ((mins % 1440) + 1440) % 1440;
    return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};
export const hoursByDay = new Map();
for (const group of hoursGroups) {
    for (const day of group.days)
        hoursByDay.set(day, { open: group.open, close: group.close });
}
/** Booking slots for a given day, every 30 minutes */
export function slotsForDay(day) {
    const hours = hoursByDay.get(day);
    if (!hours)
        return [];
    const start = toMinutes(hours.open);
    let end = toMinutes(hours.close);
    if (end <= start)
        end += 1440;
    const last = end - restaurant.reservation.lastSlotBeforeCloseMinutes;
    const slots = [];
    for (let t = start; t <= last; t += 30)
        slots.push(minutesToTime(t));
    return slots;
}
export function slotsByWeekday() {
    const map = {};
    for (let day = 0; day < 7; day += 1)
        map[day] = slotsForDay(day);
    return map;
}
const WEEKDAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
export function cairoNow() {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        weekday: "short",
        hour: "2-digit",
        minute: "2-digit",
        hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (type) => parts.find((part) => part.type === type)?.value ?? "";
    return {
        day: WEEKDAY_INDEX[get("weekday")] ?? 0,
        minutes: Number(get("hour")) * 60 + Number(get("minute")),
    };
}
export function cairoToday() {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: "Africa/Cairo",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(new Date());
}
export function isOpenNow() {
    const { day, minutes } = cairoNow();
    const today = hoursByDay.get(day);
    if (today) {
        const open = toMinutes(today.open);
        let close = toMinutes(today.close);
        if (close <= open)
            close += 1440;
        if (minutes >= open && minutes < close)
            return true;
    }
    const yesterday = (day + 6) % 7;
    const previous = hoursByDay.get(yesterday);
    if (previous) {
        const open = toMinutes(previous.open);
        let close = toMinutes(previous.close);
        if (close <= open) {
            close += 1440;
            const shifted = minutes + 1440;
            if (shifted >= open && shifted < close)
                return true;
        }
    }
    return false;
}
export const dayNames = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
/** Next opening time, shown while the restaurant is closed */
export function nextOpening() {
    const { day, minutes } = cairoNow();
    for (let offset = 0; offset < 8; offset += 1) {
        const candidate = (day + offset) % 7;
        const hours = hoursByDay.get(candidate);
        if (!hours)
            continue;
        const open = toMinutes(hours.open);
        if (offset === 0 && minutes >= open)
            continue;
        return { dayName: offset === 0 ? "النهاردة" : offset === 1 ? "بكرة" : dayNames[candidate], time: hours.open };
    }
    return null;
}
