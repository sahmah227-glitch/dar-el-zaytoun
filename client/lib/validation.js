import { z } from "zod";
import { restaurant } from "../data/restaurant.js";
import { cairoNow, cairoToday, hoursByDay, slotsForDay, toMinutes } from "./hours.js";
const phoneRegex = /^01[0125]\d{8}$/;
export const reservationSchema = z.object({
    name: z
        .string()
        .trim()
        .min(3, "اكتب الاسم بالكامل (٣ حروف على الأقل)")
        .max(60, "الاسم طويل أوي"),
    phone: z
        .string()
        .trim()
        .transform((value) => value.replace(/[\s\-()]/g, "").replace(/^\+?20/, "0"))
        .refine((value) => phoneRegex.test(value), "رقم موبايل مصري غير صحيح — مثال: 01012345678"),
    partySize: z.coerce
        .number()
        .int("عدد الأفراد لازم يكون رقم صحيح")
        .min(1, "أقل عدد فرد واحد")
        .max(restaurant.reservation.maxPartySize, `أقصى عدد ${restaurant.reservation.maxPartySize} أفراد — كلمنا على التليفون للتجمّعات الأكبر`),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "اختار تاريخ صحيح"),
    time: z.string().regex(/^\d{2}:\d{2}$/, "اختار وقت صحيح"),
    notes: z.string().trim().max(300, "الملاحظات أطول من ٣٠٠ حرف").optional().default(""),
});
export const orderItemSchema = z.object({
    id: z.string().trim().min(1).max(80),
    qty: z.coerce
        .number()
        .int("الكمية لازم تكون رقم صحيح")
        .min(1, "الكمية لازم تكون ١ على الأقل")
        .max(50, "الكمية كبيرة أوي — كلمنا على التليفون"),
});
export const orderSchema = z
    .object({
    name: z
        .string()
        .trim()
        .min(3, "اكتب الاسم بالكامل (٣ حروف على الأقل)")
        .max(60, "الاسم طويل أوي"),
    phone: z
        .string()
        .trim()
        .transform((value) => value.replace(/[\s\-()]/g, "").replace(/^\+?20/, "0"))
        .refine((value) => /^01[0125]\d{8}$/.test(value), "رقم موبايل مصري غير صحيح — مثال: 01012345678"),
    type: z.enum(["delivery", "pickup"], { message: "اختار توصيل ولا استلام من الفرع" }),
    address: z.string().trim().max(200, "العنوان طويل أوي").optional().default(""),
    notes: z.string().trim().max(300, "الملاحظات أطول من ٣٠٠ حرف").optional().default(""),
    items: z.array(orderItemSchema).min(1, "السلة فاضية").max(30, "عدد الأصناف كبير أوي"),
})
    .superRefine((value, ctx) => {
    if (value.type === "delivery" && value.address.trim().length < 10) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["address"],
            message: "اكتب العنوان بالتفصيل (١٠ حروف على الأقل)",
        });
    }
});
export function addDays(iso, days) {
    const [year, month, day] = iso.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}
/** Business rules: enforced on the server, reused by the client for quick feedback */
export function checkReservationRules(input) {
    const today = cairoToday();
    const maxDate = addDays(today, restaurant.reservation.windowDays);
    if (input.date < today)
        return "التاريخ اللي اخترته عدّى";
    if (input.date > maxDate)
        return `الحجز متاح لحد ${restaurant.reservation.windowDays} يوم قدام`;
    const weekday = new Date(`${input.date}T12:00:00Z`).getUTCDay();
    const slots = slotsForDay(weekday);
    if (slots.length === 0)
        return "المطعم مقفول في اليوم ده";
    if (!slots.includes(input.time))
        return "الميعاد ده مش من مواعيد العمل";
    if (input.date === today) {
        const now = cairoNow();
        const hours = hoursByDay.get(weekday);
        let target = toMinutes(input.time);
        if (hours && target < toMinutes(hours.open))
            target += 1440;
        if (target < now.minutes + restaurant.reservation.minLeadMinutes) {
            return "اختار ميعاد بعد ساعة على الأقل من دلوقتي";
        }
    }
    return null;
}
