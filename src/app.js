import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

import routes from "./routes/index.js";
import errorMiddleware from "./middlewares/error.middleware.js";

const app = express();

// 🌍 TRUST PROXY
app.set("trust proxy", 1);

// ✅ CORS
// app.use(
//   cors({
//     origin: process.env.CLIENT_URL,
//     credentials: true,
//   }),
// );

app.use(
  cors({
    origin: ["http://localhost:5173"], // 👈 direct likho abhi
    credentials: true,
  }),
);

// 📦 BODY
app.use(express.json({ limit: "10kb" }));

// 🍪 COOKIE
app.use(cookieParser());

// 🔐 SECURITY
app.use(
  helmet({
    crossOriginResourcePolicy: false,
  }),
);

// 🚀 ROUTES
app.use("/api/v1", routes);

// ❌ 404
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// 💥 ERROR
app.use(errorMiddleware);

export default app;
