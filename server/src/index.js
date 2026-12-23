import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDb } from "./lib/db.js";
import api from "./routes/index.js";
import { errorHandler, notFound } from "./middleware/error.js";

const app = express();
const PORT = Number(process.env.PORT || 4000);
const ORIGINS = (process.env.CLIENT_ORIGIN || "http://localhost:3000")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.set("trust proxy", 1);
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ORIGINS.includes(origin)) return callback(null, true);
      return callback(new Error("origin not allowed"));
    },
    credentials: true,
  }),
);
app.use(express.json({ limit: "200kb" }));

app.get("/api/health", (_req, res) => res.json({ ok: true, uptime: process.uptime() }));
app.use("/api", api);
app.use(notFound);
app.use(errorHandler);

async function start() {
  try {
    await connectDb();
    console.log("[db] متصل بـ MongoDB");
  } catch (error) {
    console.warn("[db] MongoDB مش متاح:", error.message);
  }
  app.listen(PORT, () => console.log(`[api] شغال على http://localhost:${PORT}`));
}

start();
