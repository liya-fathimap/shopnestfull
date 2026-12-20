import mongoose from "mongoose";
import Product from "../models/Product.js";

const productFields = ["name", "category", "price", "originalPrice", "rating", "imageUrl"];

function pickProductFields(body) {
  const source = body && typeof body === "object" && !Array.isArray(body) ? body : {};
  return Object.fromEntries(
    productFields
      .filter((field) => Object.hasOwn(source, field))
      .map((field) => [field, source[field]])
  );
}

export async function getProducts(req, res, next) {
  try {
    const filter = {};
    if (req.query.category !== undefined) {
      filter.category = req.query.category;
    }
    if (req.query.maxPrice !== undefined) {
      const maxPrice = Number(req.query.maxPrice);
      if (!Number.isFinite(maxPrice) || maxPrice < 0) {
        return res.status(400).json({ error: { message: "maxPrice must be a non-negative number" } });
      }
      filter.price = { $lte: maxPrice };
    }

    const products = await Product.find(filter).sort({ createdAt: -1 });
    return res.json({ data: products });
  } catch (error) {
    return next(error);
  }
}

export async function getProductById(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: { message: "Invalid product id" } });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: { message: "Product not found" } });
    }

    return res.json({ data: product });
  } catch (error) {
    return next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await Product.create(pickProductFields(req.body));
    return res.status(201).json({ data: product });
  } catch (error) {
    return next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: { message: "Invalid product id" } });
    }

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      pickProductFields(req.body),
      { new: true, runValidators: true }
    );
    if (!product) {
      return res.status(404).json({ error: { message: "Product not found" } });
    }

    return res.json({ data: product });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: { message: "Invalid product id" } });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: { message: "Product not found" } });
    }

    return res.json({ data: { message: "Product deleted" } });
  } catch (error) {
    return next(error);
  }
}
