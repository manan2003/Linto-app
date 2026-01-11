import express from "express";
import { checkProvider } from "../services/authService.js";
import respond from "../utils/respond.js";

const router = express.Router();

router.post("/check-provider", async (req, res) => {
  const { email } = req.body;

  const result = await checkProvider(email);

  respond(res, result);
});

export default router;
