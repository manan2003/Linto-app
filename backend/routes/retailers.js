import express from "express";
import { validateRetailer } from "../services/retailerService.js";
import respond from "../utils/respond.js";

const router = express.Router();

router.post("/validate", async (req, res) => {
  const result = await validateRetailer(req.body);
  respond(res, result);
});

export default router;
