import mongoose from "mongoose";

const ReservationSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    partySize: { type: Number, required: true, min: 1 },
    date: { type: String, required: true, index: true }, // YYYY-MM-DD
    time: { type: String, required: true }, // HH:MM
    notes: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "confirmed", "cancelled"],
      default: "pending",
      index: true,
    },
  },
  { timestamps: true },
);

export const Reservation = mongoose.models.Reservation || mongoose.model("Reservation", ReservationSchema);
