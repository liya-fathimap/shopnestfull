import process from "node:process";
import "dotenv/config";
import mongoose from "mongoose";
import { connectToDatabase } from "../config/db.js";
import User from "../models/User.js";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.error("Usage: npm run make-admin -- user@example.com");
  process.exitCode = 1;
} else {
  try {
    await connectToDatabase();
    const user = await User.findOneAndUpdate(
      { email },
      { role: "admin" },
      { new: true, runValidators: true }
    );

    if (!user) {
      throw new Error(`No registered user found for ${email}`);
    }

    console.log(`${user.email} is now an admin`);
  } catch (error) {
    console.error("Unable to promote user:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
