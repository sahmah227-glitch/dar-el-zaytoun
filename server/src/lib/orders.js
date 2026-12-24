import { connectDb } from "./db.js";
import { Order } from "./models/Order.js";
import { Dish } from "./models/Dish.js";
import { randomRef } from "./ref.js";
import { cairoToday } from "./hours.js";

export const ORDER_STATUSES = ["pending", "preparing", "out_for_delivery", "delivered", "cancelled"];

export function serializeOrder(doc) {
  return {
    id: String(doc._id),
    ref: doc.ref,
    items: (doc.items || []).map((item) => ({
      dishId: item.dishId,
      nameAr: item.nameAr,
      name: item.name || "",
      price: item.price,
      qty: item.qty,
    })),
    total: doc.total,
    name: doc.name,
    phone: doc.phone,
    type: doc.type,
    address: doc.address || "",
    notes: doc.notes || "",
    status: doc.status,
    paymentMethod: doc.paymentMethod || "cash",
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
  };
}

/** Prices and names always come from the database, never from the request body. */
export async function createOrder(input) {
  await connectDb();

  const ids = [...new Set(input.items.map((item) => item.id))];
  const dishes = await Dish.find({ slug: { $in: ids } }).lean();
  const bySlug = new Map(dishes.map((dish) => [dish.slug, dish]));

  const missing = ids.filter((id) => !bySlug.has(id));
  if (missing.length > 0) return { missing };

  const items = input.items.map((item) => {
    const dish = bySlug.get(item.id);
    return {
      dishId: dish.slug,
      nameAr: dish.nameAr,
      name: dish.name || "",
      price: dish.price,
      qty: item.qty,
    };
  });

  const total = items.reduce((sum, item) => sum + item.price * item.qty, 0);

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const doc = await Order.create({
        ref: randomRef(),
        items,
        total,
        name: input.name,
        phone: input.phone,
        type: input.type,
        address: input.type === "delivery" ? input.address : "",
        notes: input.notes || "",
        status: "pending",
        paymentMethod: "cash",
      });
      return { order: serializeOrder(doc) };
    } catch (error) {
      if (error?.code === 11000 && attempt < 4) continue; // duplicate code, try another one
      throw error;
    }
  }

  throw new Error("could not generate a unique order code");
}

export async function listOrders() {
  await connectDb();
  const docs = await Order.find().sort({ createdAt: -1 }).lean();
  return docs.map(serializeOrder);
}

export async function getOrderByRef(ref) {
  await connectDb();
  const doc = await Order.findOne({ ref: String(ref).toUpperCase() }).lean();
  return doc ? serializeOrder(doc) : null;
}

export async function updateOrderStatus(id, status) {
  await connectDb();
  const doc = await Order.findByIdAndUpdate(id, { status }, { new: true }).lean();
  return doc ? serializeOrder(doc) : null;
}

export async function getOrderStats() {
  await connectDb();
  const today = cairoToday();
  const startOfToday = new Date(`${today}T00:00:00+02:00`);

  const [counts] = await Order.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
        preparing: { $sum: { $cond: [{ $eq: ["$status", "preparing"] }, 1, 0] } },
        outForDelivery: { $sum: { $cond: [{ $eq: ["$status", "out_for_delivery"] }, 1, 0] } },
        delivered: { $sum: { $cond: [{ $eq: ["$status", "delivered"] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
        today: { $sum: { $cond: [{ $gte: ["$createdAt", startOfToday] }, 1, 0] } },
        todayRevenue: {
          $sum: {
            $cond: [
              { $and: [{ $gte: ["$createdAt", startOfToday] }, { $ne: ["$status", "cancelled"] }] },
              "$total",
              0,
            ],
          },
        },
      },
    },
  ]);

  return {
    total: counts?.total ?? 0,
    pending: counts?.pending ?? 0,
    preparing: counts?.preparing ?? 0,
    outForDelivery: counts?.outForDelivery ?? 0,
    delivered: counts?.delivered ?? 0,
    cancelled: counts?.cancelled ?? 0,
    today: counts?.today ?? 0,
    todayRevenue: counts?.todayRevenue ?? 0,
  };
}
