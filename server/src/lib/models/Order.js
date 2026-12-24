import mongoose from "mongoose";

const OrderItemSchema = new mongoose.Schema(
  {
    dishId: { type: String, required: true, trim: true },
    nameAr: { type: String, required: true, trim: true },
    name: { type: String, default: "", trim: true },
    price: { type: Number, required: true, min: 0 },
    qty: { type: Number, required: true, min: 1, max: 50 },
  },
  { _id: false },
);

const OrderSchema = new mongoose.Schema(
  {
    ref: { type: String, required: true, unique: true, trim: true },
    items: { type: [OrderItemSchema], required: true, validate: (value) => value.length > 0 },
    total: { type: Number, required: true, min: 0 },
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true, index: true },
    type: { type: String, enum: ["delivery", "pickup"], required: true, index: true },
    address: { type: String, default: "", trim: true },
    notes: { type: String, default: "", trim: true },
    status: {
      type: String,
      enum: ["pending", "preparing", "out_for_delivery", "delivered", "cancelled"],
      default: "pending",
      index: true,
    },
    paymentMethod: { type: String, enum: ["cash"], default: "cash" },
  },
  { timestamps: true },
);

export const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);
