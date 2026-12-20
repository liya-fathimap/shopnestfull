import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  updateOrderStatus,
} from "../controllers/orderController.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.js";

const router = Router();

router.post("/", authenticateToken, createOrder);
router.get("/my", authenticateToken, getMyOrders);
router.put("/:id/status", authenticateToken, requireAdmin, updateOrderStatus);

export default router;
