import "dotenv/config";
import app from "./src/app.js";

/**
 * نقطة الدخول على Vercel: بيشغل الملف ده كـserverless function وبيمرر كل الطلبات للـExpress app.
 * محليًا بنشغل src/index.js اللي بيسمع على بورت.
 */
export default app;
