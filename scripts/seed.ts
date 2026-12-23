/**
 * بيانات تجريبية للحجوزات — للتجربة والمراجعة بس.
 * شغّله بـ: npm run seed   |   امسحه بـ: npm run db:reset
 * الموقع نفسه مش بيعتمد على البيانات دي في أي حاجة.
 */
import { getDb } from "../lib/db";

function cairoToday(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const today = cairoToday();

const demo = [
  { ref: "DZ-4K7QM", name: "منة الله سيد", phone: "01012345678", party: 4, date: today, time: "20:00", notes: "عشاء عائلي، كرسي أطفال لو سمحتم", status: "confirmed" },
  { ref: "DZ-9RT2P", name: "أحمد فتحي", phone: "01198765432", party: 2, date: today, time: "21:30", notes: null, status: "pending" },
  { ref: "DZ-7XW3N", name: "نورهان مصطفى", phone: "01234567890", party: 6, date: addDays(today, 1), time: "19:00", notes: "عيد ميلاد — ممكن شمعة على الحلو؟", status: "pending" },
  { ref: "DZ-2HBC5", name: "كريم عبد العزيز", phone: "01055512345", party: 3, date: addDays(today, 1), time: "22:00", notes: null, status: "confirmed" },
  { ref: "DZ-6LMD8", name: "سلمى ياسر", phone: "01555667788", party: 8, date: addDays(today, 2), time: "20:30", notes: "طاولة بعيدة عن الباب لو ممكن", status: "pending" },
  { ref: "DZ-3QVK9", name: "محمود حسن", phone: "01099887766", party: 2, date: addDays(today, 3), time: "18:30", notes: null, status: "confirmed" },
  { ref: "DZ-8NPT4", name: "دينا إبراهيم", phone: "01277889900", party: 5, date: addDays(today, 4), time: "21:00", notes: null, status: "pending" },
  { ref: "DZ-5JRS7", name: "طارق منير", phone: "01112223344", party: 4, date: addDays(today, -2), time: "20:00", notes: "اتصل وألغى", status: "cancelled" },
  { ref: "DZ-1ZBW6", name: "هبة الله عادل", phone: "01066778899", party: 3, date: addDays(today, -1), time: "19:30", notes: null, status: "confirmed" },
];

const db = getDb();
const insert = db.prepare(
  `INSERT OR IGNORE INTO reservations (ref, name, phone, party_size, reserved_date, reserved_time, notes, status)
   VALUES (@ref, @name, @phone, @party, @date, @time, @notes, @status)`,
);

let added = 0;
for (const row of demo) {
  const result = insert.run(row);
  added += result.changes;
}

console.log(`تم إضافة ${added} حجز تجريبي.`);
