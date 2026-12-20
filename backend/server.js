import process from "node:process";
import "dotenv/config";
import app from "./app.js";
import { connectToDatabase } from "./config/db.js";

const port = Number(process.env.PORT) || 8000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET must be set to a secret of at least 32 characters");
}

try {
  await connectToDatabase();
  app.listen(port, () => {
    console.log(`ShopNest API: http://localhost:${port}`);
    console.log(`Health check: http://localhost:${port}/api/health`);
  });
} catch (error) {
  console.error("Unable to start ShopNest API:", error.message);
  process.exitCode = 1;
}
