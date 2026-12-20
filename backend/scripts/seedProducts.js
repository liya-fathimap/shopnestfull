import process from "node:process";
import "dotenv/config";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/db.js";
import Product from "../models/Product.js";

try {
  await connectToDatabase();
  const existingCount = await Product.countDocuments();
  if (existingCount > 0) {
    throw new Error(`Products already exist (${existingCount}); refusing to seed duplicates`);
  }

  const productsPath = new URL("../../frontend/public/products.json", import.meta.url);
  const products = JSON.parse(await readFile(fileURLToPath(productsPath), "utf8"));
  const seedProducts = products.map((product) =>
    Object.fromEntries(Object.entries(product).filter(([field]) => field !== "id"))
  );
  const inserted = await Product.insertMany(seedProducts);
  console.log(`Seeded ${inserted.length} products`);
} catch (error) {
  console.error("Unable to seed products:", error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
