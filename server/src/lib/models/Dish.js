import mongoose from "mongoose";

const DishSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    nameAr: { type: String, required: true, trim: true },
    category: {
      type: String,
      required: true,
      enum: ["mezze", "mains", "grills", "desserts", "drinks"],
      index: true,
    },
    description: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    image: { type: String, required: true },
    tags: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
    available: { type: Boolean, default: true, index: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true },
);

export const Dish = mongoose.models.Dish || mongoose.model("Dish", DishSchema);
