import { z } from "zod";
import { connectDb } from "./db.js";
import { Dish } from "./models/Dish.js";
import { dishes as seedDishes } from "../data/restaurant.js";

export const dishInputSchema = z.object({
  name: z.string().trim().min(1, "الاسم الإنجليزي مطلوب").max(60),
  nameAr: z.string().trim().min(1, "الاسم العربي مطلوب").max(60),
  category: z.enum(["mezze", "mains", "grills", "desserts", "drinks"], {
    errorMap: () => ({ message: "اختار قسم صحيح" }),
  }),
  description: z.string().trim().min(1, "الوصف مطلوب").max(320, "الوصف أطول من ٣٢٠ حرف"),
  price: z.coerce.number().int("السعر لازم يكون رقم صحيح").min(1, "السعر لازم يكون أكبر من صفر").max(100000),
  image: z.string().trim().min(1, "مسار الصورة مطلوب").max(300),
  tags: z.array(z.string().trim().max(24)).max(4, "٤ وسوم كتير").optional().default([]),
  featured: z.coerce.boolean().optional().default(false),
  available: z.coerce.boolean().optional().default(true),
});

export function serializeDish(doc) {
  return {
    id: doc.slug,
    name: doc.name,
    nameAr: doc.nameAr,
    category: doc.category,
    description: doc.description,
    price: doc.price,
    image: doc.image,
    tags: Array.isArray(doc.tags) ? doc.tags : [],
    featured: Boolean(doc.featured),
    available: Boolean(doc.available),
  };
}

export async function listDishes({ includeHidden = false } = {}) {
  try {
    await connectDb();
    const filter = includeHidden ? {} : { available: true };
    const docs = await Dish.find(filter).sort({ sortOrder: 1, name: 1 }).lean();
    if (docs.length > 0) return docs.map(serializeDish);
  } catch (error) {
    console.warn("[dishes] MongoDB غير متاح — بنعرض منيو الـ seed مؤقتًا:", error.message);
  }
  return seedDishes.map((dish) => ({ ...dish, tags: dish.tags ?? [], available: true }));
}

export async function getDish(slug) {
  try {
    await connectDb();
    const doc = await Dish.findOne({ slug, available: true }).lean();
    if (doc) return serializeDish(doc);
  } catch (error) {
    console.warn("[dishes] MongoDB غير متاح — بنعرض منيو الـ seed مؤقتًا:", error.message);
  }
  const fallback = seedDishes.find((dish) => dish.id === slug);
  return fallback ? { ...fallback, tags: fallback.tags ?? [], available: true } : null;
}

export async function getDishForAdmin(slug) {
  await connectDb();
  const doc = await Dish.findOne({ slug }).lean();
  return doc ? serializeDish(doc) : null;
}

function slugify(value) {
  const base = String(value)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 40);
  return base || "dish";
}

export async function createDish(input) {
  await connectDb();

  let slug = slugify(input.name);
  let suffix = 2;
  while (await Dish.exists({ slug })) {
    slug = `${slugify(input.name)}-${suffix}`;
    suffix += 1;
  }

  const last = await Dish.findOne().sort({ sortOrder: -1 }).lean();
  const sortOrder = (last?.sortOrder ?? 0) + 1;

  const doc = await Dish.create({
    slug,
    name: input.name,
    nameAr: input.nameAr,
    category: input.category,
    description: input.description,
    price: input.price,
    image: input.image,
    tags: input.tags ?? [],
    featured: Boolean(input.featured),
    available: Boolean(input.available),
    sortOrder,
  });

  return serializeDish(doc);
}

export async function updateDish(slug, input) {
  await connectDb();
  const doc = await Dish.findOneAndUpdate(
    { slug },
    {
      name: input.name,
      nameAr: input.nameAr,
      category: input.category,
      description: input.description,
      price: input.price,
      image: input.image,
      tags: input.tags ?? [],
      featured: Boolean(input.featured),
      available: Boolean(input.available),
    },
    { new: true },
  ).lean();
  return doc ? serializeDish(doc) : null;
}

export async function setDishAvailability(slug, available) {
  await connectDb();
  const doc = await Dish.findOneAndUpdate({ slug }, { available: Boolean(available) }, { new: true }).lean();
  return doc ? serializeDish(doc) : null;
}

export async function deleteDish(slug) {
  await connectDb();
  const result = await Dish.deleteOne({ slug });
  return result.deletedCount > 0;
}
