const AR_MONTHS = [
    "يناير",
    "فبراير",
    "مارس",
    "أبريل",
    "مايو",
    "يونيو",
    "يوليو",
    "أغسطس",
    "سبتمبر",
    "أكتوبر",
    "نوفمبر",
    "ديسمبر",
];
const AR_DAYS = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
/** 2026-12-26 -> "الجمعة 26 ديسمبر 2026" */
export function formatArabicDate(iso) {
    const [year, month, day] = iso.split("-").map(Number);
    if (!year || !month || !day)
        return iso;
    const date = new Date(Date.UTC(year, month - 1, day));
    return `${AR_DAYS[date.getUTCDay()]} ${day} ${AR_MONTHS[month - 1]} ${year}`;
}
/** "13:30" -> "1:30 م" */
export function formatTime(time) {
    const [h, m] = time.split(":").map(Number);
    const suffix = h < 12 ? "ص" : "م";
    const hour = h % 12 === 0 ? 12 : h % 12;
    return `${hour}:${String(m).padStart(2, "0")} ${suffix}`;
}
export function formatPrice(value) {
    return `${value} ج.م`;
}
/** 01001234567 -> 0100 123 4567 */
export function formatPhone(phone) {
    const digits = phone.replace(/\D/g, "");
    if (digits.length !== 11)
        return phone;
    return `${digits.slice(0, 4)} ${digits.slice(4, 7)} ${digits.slice(7)}`;
}
