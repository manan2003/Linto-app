import express from "express";
import authRoutes from "./auth.js";
import retailerRoutes from "./retailers.js";
import adminRoutes from "./admin.js";

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/retailers", retailerRoutes);
router.use("/admin", adminRoutes);

export default router;
