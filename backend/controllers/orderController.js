import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

const validStatuses = ["pending", "shipped", "delivered"];

export async function createOrder(req, res, next) {
  try {
    const { items } = req.body ?? {};
    if (
      !Array.isArray(items) ||
      items.length === 0 ||
      items.length > 50 ||
      items.some(
        (item) =>
          !item ||
          !mongoose.isValidObjectId(item.productId) ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1 ||
          item.quantity > 100
      )
    ) {
      return res.status(400).json({
        error: { message: "Provide 1 to 50 items with a valid productId and quantity from 1 to 100" },
      });
    }

    const productIds = items.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds } });
    const productsById = new Map(products.map((product) => [product.id, product]));

    const orderItems = items.map(({ productId, quantity }) => {
      const product = productsById.get(productId);
      if (!product) {
        return null;
      }
      return {
        productId: product._id,
        name: product.name,
        quantity,
        price: product.price,
      };
    });

    if (orderItems.some((item) => item === null)) {
      return res.status(400).json({ error: { message: "One or more products do not exist" } });
    }

    const totalAmount = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );
    const order = await Order.create({
      userId: req.user._id,
      items: orderItems,
      totalAmount,
    });

    return res.status(201).json({ data: order });
  } catch (error) {
    return next(error);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    return res.json({ data: orders });
  } catch (error) {
    return next(error);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: { message: "Invalid order id" } });
    }

    const { status } = req.body ?? {};
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        error: { message: "Status must be pending, shipped, or delivered" },
      });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!order) {
      return res.status(404).json({ error: { message: "Order not found" } });
    }

    return res.json({ data: order });
  } catch (error) {
    return next(error);
  }
}
