import "dotenv/config";
import { createApp } from "./app.js";
import { connectDB } from "./config/db.js";
import { seedDatabase } from "./utils/seed.js";

const PORT = Number(process.env.PORT) || 8000;

async function start() {
  try {
    const conn = await connectDB();
    console.log(`[MongoDB] Connected to database "${conn.name}" at ${conn.host}:${conn.port}`);
    await seedDatabase();
    console.log("[Seed] Verified initial universities, students, SOPs, and visa audits.");

    const app = createApp();
    app.listen(PORT, () => {
      console.log(`[Express] ScholarPilot API listening on http://127.0.0.1:${PORT}`);
    });
  } catch (err) {
    console.error("[Startup Error] Failed to connect to MongoDB:", err.message);
    process.exit(1);
  }
}

start();
