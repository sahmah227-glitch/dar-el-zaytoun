import "dotenv/config";
import app from "./app.js";
import { connectDb } from "./lib/db.js";

const PORT = Number(process.env.PORT || 4000);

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
