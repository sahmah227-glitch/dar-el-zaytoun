import { connectDb } from "./db.js";
import { Settings } from "./models/Settings.js";
import { restaurant, hoursGroups, categories } from "../data/restaurant.js";

/** الإعدادات الافتراضية — بتتزرع مرة واحدة وبعدها بتتحرر من لوحة الأدمن */
export function defaultSettings() {
  return {
    key: "default",
    nameAr: restaurant.nameAr,
    nameEn: restaurant.nameEn,
    tagline: restaurant.tagline,
    shortDescription: restaurant.shortDescription,
    logo: { emblem: "olive", text: restaurant.nameAr, imageUrl: "" },
    theme: {
      background: "#0C0B0A",
      surface: "#141312",
      text: "#F3EFE7",
      accent: "#F2542D",
      accentSoft: "#F09A72",
    },
    phone: restaurant.phone,
    mobile: restaurant.mobile,
    email: restaurant.email,
    social: [
      { label: "إنستجرام", url: "https://instagram.com" },
      { label: "فيسبوك", url: "https://facebook.com" },
    ],
    address: restaurant.address,
    hours: hoursGroups.map((group) => ({ ...group })),
    categories: categories.map((category) => ({ ...category })),
    home: {
      heroTitle: restaurant.nameAr,
      heroSubtitle: restaurant.shortDescription,
      heroImage: "/images/site/hero.webp",
      aboutImage: "/images/site/about.webp",
      story: restaurant.story,
      features: restaurant.features,
      policies: restaurant.policies,
    },
    reservation: restaurant.reservation,
    seo: {
      title: `${restaurant.nameAr} | ${restaurant.tagline}`,
      description: restaurant.shortDescription,
      keywords: ["مطعم مصري", "مشويات", "المعادي"],
      ogImage: "/images/site/hero.webp",
    },
  };
}

export async function getSettings() {
  await connectDb();
  let doc = await Settings.findOne({ key: "default" }).lean();
  if (!doc) {
    await Settings.create(defaultSettings());
    doc = await Settings.findOne({ key: "default" }).lean();
  }
  const { _id, __v, createdAt, updatedAt, ...rest } = doc;
  return rest;
}

export async function updateSettings(patch) {
  await connectDb();
  const doc = await Settings.findOneAndUpdate(
    { key: "default" },
    { $set: patch },
    { new: true, upsert: true, runValidators: true },
  ).lean();
  const { _id, __v, createdAt, updatedAt, ...rest } = doc;
  return rest;
}
