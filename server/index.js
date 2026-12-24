import "dotenv/config";
import app from "./src/app.js";

/**
 * Vercel entry: this file runs as a serverless function and hands every request to the Express app.
 * Locally we run src/index.js, which listens on a port.
 */
export default app;
