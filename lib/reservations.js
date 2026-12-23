import { connectDb } from "./db.js";
import { Reservation } from "./models/Reservation.js";
import { randomRef } from "./ref.js";
import { cairoToday } from "./hours.js";

export function serializeReservation(doc) {
  return {
    id: String(doc._id),
    ref: doc.ref,
    name: doc.name,
    phone: doc.phone,
    partySize: doc.partySize,
    date: doc.date,
    time: doc.time,
    notes: doc.notes || "",
    status: doc.status,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  };
}

export async function createReservation(input) {
  await connectDb();

  const duplicate = await Reservation.findOne({
    phone: input.phone,
    date: input.date,
    time: input.time,
    status: { $ne: "cancelled" },
  }).lean();

  if (duplicate) return { duplicate: true };

  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const doc = await Reservation.create({
        ref: randomRef(),
        name: input.name,
        phone: input.phone,
        partySize: input.partySize,
        date: input.date,
        time: input.time,
        notes: input.notes || "",
        status: "pending",
      });
      return { reservation: serializeReservation(doc) };
    } catch (error) {
      if (error?.code === 11000 && attempt < 4) continue; // كود حجز مكرر — بنجرب تاني
      throw error;
    }
  }

  throw new Error("could not generate a unique reservation code");
}

export async function listReservations() {
  await connectDb();
  const docs = await Reservation.find().sort({ date: -1, time: -1, createdAt: -1 }).lean();
  return docs.map(serializeReservation);
}

export async function getReservationByRef(ref) {
  await connectDb();
  const doc = await Reservation.findOne({ ref: String(ref).toUpperCase() }).lean();
  return doc ? serializeReservation(doc) : null;
}

export async function updateReservationStatus(id, status) {
  await connectDb();
  const doc = await Reservation.findByIdAndUpdate(id, { status }, { new: true }).lean();
  return doc ? serializeReservation(doc) : null;
}

export async function getStats() {
  await connectDb();
  const today = cairoToday();

  const [counts] = await Reservation.aggregate([
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        pending: { $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] } },
        confirmed: { $sum: { $cond: [{ $eq: ["$status", "confirmed"] }, 1, 0] } },
        cancelled: { $sum: { $cond: [{ $eq: ["$status", "cancelled"] }, 1, 0] } },
        today: { $sum: { $cond: [{ $eq: ["$date", today] }, 1, 0] } },
      },
    },
  ]);

  const [guests] = await Reservation.aggregate([
    { $match: { status: { $ne: "cancelled" }, date: { $gte: today } } },
    { $group: { _id: null, guests: { $sum: "$partySize" } } },
  ]);

  return {
    total: counts?.total ?? 0,
    pending: counts?.pending ?? 0,
    confirmed: counts?.confirmed ?? 0,
    cancelled: counts?.cancelled ?? 0,
    today: counts?.today ?? 0,
    upcomingGuests: guests?.guests ?? 0,
  };
}
