/**
 * Fills the database with the base menu (and optional demo reservations).
 *
 *   npm run seed                      - dishes and settings only
 *   npm run seed -- --with-demo       - dishes and settings plus 9 demo reservations
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

// Load .env.local by hand: this script runs outside Next
const envPath = path.join(process.cwd(), ".env");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf8").split("\n")) {
    const match = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    const [, key, rawValue] = match;
    if (!process.env[key]) process.env[key] = rawValue.replace(/^["']|["']$/g, "");
  }
}

const { dishes } = await import("./data/restaurant.js");
const { connectDb, getMongoUri } = await import("./lib/db.js");
const { Dish } = await import("./lib/models/Dish.js");
const { Reservation } = await import("./lib/models/Reservation.js");
const { getSettings } = await import("./lib/settings.js");

function cairoToday() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function addDays(iso, days) {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

const withDemo = process.argv.includes("--with-demo");

const safeUri = getMongoUri().replace(/\/\/[^@]+@/, "//***@");
console.log("بنتصل بقاعدة البيانات:", safeUri);
await connectDb();

let dishesAdded = 0;
for (const [index, dish] of dishes.entries()) {
  const result = await Dish.updateOne(
    { slug: dish.id },
    {
      $set: {
        name: dish.name,
        nameAr: dish.nameAr,
        category: dish.category,
        description: dish.description,
        price: dish.price,
        image: dish.image,
        tags: dish.tags ?? [],
        featured: Boolean(dish.featured),
        available: true,
        sortOrder: index,
      },
      $setOnInsert: { slug: dish.id },
    },
    { upsert: true },
  );
  if (result.upsertedCount) dishesAdded += 1;
}

console.log(`الأطباق: ${await Dish.countDocuments()} في القاعدة (${dishesAdded} جديد).`);

if (withDemo) {
  const today = cairoToday();
  const demo = [
    { ref: "DZ-4K7QM", name: "منة الله سيد", phone: "01012345678", partySize: 4, date: today, time: "20:00", notes: "عشاء عائلي، كرسي أطفال لو سمحتم", status: "confirmed" },
    { ref: "DZ-9RT2P", name: "أحمد فتحي", phone: "01198765432", partySize: 2, date: today, time: "21:30", notes: "", status: "pending" },
    { ref: "DZ-7XW3N", name: "نورهان مصطفى", phone: "01234567890", partySize: 6, date: addDays(today, 1), time: "19:00", notes: "عيد ميلاد — ممكن شمعة على الحلو؟", status: "pending" },
    { ref: "DZ-2HBC5", name: "كريم عبد العزيز", phone: "01055512345", partySize: 3, date: addDays(today, 1), time: "22:00", notes: "", status: "confirmed" },
    { ref: "DZ-6LMD8", name: "سلمى ياسر", phone: "01555667788", partySize: 8, date: addDays(today, 2), time: "20:30", notes: "طاولة بعيدة عن الباب لو ممكن", status: "pending" },
    { ref: "DZ-3QVK9", name: "محمود حسن", phone: "01099887766", partySize: 2, date: addDays(today, 3), time: "18:30", notes: "", status: "confirmed" },
    { ref: "DZ-8NPT4", name: "دينا إبراهيم", phone: "01277889900", partySize: 5, date: addDays(today, 4), time: "21:00", notes: "", status: "pending" },
    { ref: "DZ-5JRS7", name: "طارق منير", phone: "01112223344", partySize: 4, date: addDays(today, -2), time: "20:00", notes: "اتصل وألغى", status: "cancelled" },
    { ref: "DZ-1ZBW6", name: "هبة الله عادل", phone: "01066778899", partySize: 3, date: addDays(today, -1), time: "19:30", notes: "", status: "confirmed" },
  ];

  let added = 0;
  for (const row of demo) {
    const result = await Reservation.updateOne({ ref: row.ref }, { $setOnInsert: row }, { upsert: true });
    if (result.upsertedCount) added += 1;
  }
  console.log(`الحجوزات التجريبية: ${added} جديدة، الإجمالي ${await Reservation.countDocuments()}.`);
}

const settings = await getSettings();
console.log(`إعدادات المطعم: ${settings.nameAr} ✓`);

await mongoose.disconnect();
console.log("خلصنا ✓");
