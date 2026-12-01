
import { Router } from "express";

import {
  signup,
  login,
} from "../controllers/auth.controller";

import authMiddleware, {
  AuthRequest,
} from "../../../middleware/auth.middleware";

const router = Router();

// User registration
router.post("/signup", signup);

// User login
router.post("/login", login);

// Get authenticated user
router.get(
  "/me",
  authMiddleware,
  (req: AuthRequest, res) => {
    res.status(200).json({
      success: true,
      message: "Authenticated user retrieved successfully",
      data: {
        user: req.user,
      },
    });
  }
);

export default router;
