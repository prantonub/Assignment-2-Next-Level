
import { Router } from "express";
import {
  signup,
  login,
} from "../controllers/auth.controller";

const router = Router();

// User registration
router.post("/signup", signup);

// User login
router.post("/login", login);

export default router;
