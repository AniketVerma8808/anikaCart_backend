import express from "express";
import * as controller from "./auth.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";
import validate from "../../middlewares/validate.middleware.js";
import { authLimiter } from "../../middlewares/rateLimit.middleware.js";

import {
  registerSchema,
  loginSchema,
  resetPasswordSchema,
  otpSchema,
} from "./auth.validation.js";

const router = express.Router();

// ================= AUTH =================
router.post(
  "/register",
  authLimiter,
  validate(registerSchema),
  controller.register,
);
router.post("/login", authLimiter, validate(loginSchema), controller.login);

router.get("/me", authMiddleware, controller.getMe);

router.post("/refresh", controller.refresh);
router.post("/logout", authMiddleware, controller.logout);

// ================= PASSWORD =================
router.post("/forgot-password", authLimiter, controller.forgotPassword);
router.post(
  "/verify-otp",
  authLimiter,
  validate(otpSchema),
  controller.verifyOtp,
);

router.post(
  "/reset-password",
  authLimiter,
  validate(resetPasswordSchema),
  controller.resetPassword,
);

// ================= USER =================
router.post("/change-password", authMiddleware, controller.changePassword);

export default router;
