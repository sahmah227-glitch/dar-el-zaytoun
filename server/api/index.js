import "dotenv/config";
import app from "../src/app.js";

/** Vercel بيشغل الملف ده كـserverless function، والـExpress app نفسه هو الـhandler */
export default app;
