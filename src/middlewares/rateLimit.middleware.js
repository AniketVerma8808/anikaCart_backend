import rateLimit from "express-rate-limit";

// 🔐 Strict limiter (auth routes ke liye)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20, // max 20 requests
  message: {
    success: false,
    message: "Too many requests, try again later",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 🌐 General limiter (optional - pura app)
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
