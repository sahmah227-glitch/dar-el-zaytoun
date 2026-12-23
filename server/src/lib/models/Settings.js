import mongoose from "mongoose";

const LinkSchema = new mongoose.Schema({ label: String, url: String }, { _id: false });

const SettingsSchema = new mongoose.Schema(
  {
    key: { type: String, default: "default", unique: true },
    nameAr: { type: String, default: "" },
    nameEn: { type: String, default: "" },
    tagline: { type: String, default: "" },
    shortDescription: { type: String, default: "" },
    logo: {
      emblem: { type: String, default: "olive" },
      text: { type: String, default: "" },
      imageUrl: { type: String, default: "" },
    },
    theme: {
      background: { type: String, default: "#0C0B0A" },
      surface: { type: String, default: "#141312" },
      text: { type: String, default: "#F3EFE7" },
      accent: { type: String, default: "#F2542D" },
      accentSoft: { type: String, default: "#F09A72" },
    },
    phone: { display: String, tel: String },
    mobile: { display: String, tel: String, whatsapp: String },
    email: { type: String, default: "" },
    social: { type: [LinkSchema], default: [] },
    address: {
      line1: String,
      line2: String,
      full: String,
      lat: Number,
      lng: Number,
      mapUrl: String,
      directionsUrl: String,
    },
    hours: {
      type: [{ label: String, days: [Number], open: String, close: String }],
      default: [],
    },
    categories: {
      type: [{ id: String, name: String, note: String }],
      default: [],
    },
    home: {
      heroTitle: String,
      heroSubtitle: String,
      heroImage: String,
      aboutImage: String,
      story: [String],
      features: [{ title: String, body: String }],
      policies: [String],
    },
    reservation: {
      maxPartySize: { type: Number, default: 12 },
      windowDays: { type: Number, default: 60 },
      minLeadMinutes: { type: Number, default: 60 },
      lastSlotBeforeCloseMinutes: { type: Number, default: 30 },
    },
    seo: {
      title: String,
      description: String,
      keywords: [String],
      ogImage: String,
    },
  },
  { timestamps: true },
);

export const Settings = mongoose.models.Settings || mongoose.model("Settings", SettingsSchema);
