import express from "express";
import { verifyUser } from "../middleware/auth.js";
import { adminOnly } from "../middleware/adminOnly.js";
import { approveUser, listUsers } from "../services/userService.js";
import respond from "../utils/respond.js";

const router = express.Router();

router.use(verifyUser, adminOnly);

router.post("/approve-user", async (req, res) => {
  const { userId } = req.body;
  const result = await approveUser(userId);
  respond(res, result);
});

router.get("/users", async (req, res) => {
  const result = await listUsers();
  respond(res, result);
});

export default router;
