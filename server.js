const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./utils/swagger");

// Centralized routes
const appRoutes = require("./routes/appRoutes.js");

const app = express();

// ✅ Environment Variables
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";

// ✅ Allowed origins (for local + Railway)
const allowedOrigins = [
  "http://localhost:3000",       // React local dev
  "http://localhost:4173",       // Vite local preview
  FRONTEND_URL,                  // Production (from env)
  "https://hopper.proxy.rlwy.net",  // Railway frontend
  "http://hopper.proxy.rlwy.net:58368",   // HTTP fallback
];

// ✅ Enhanced CORS setup with debug logs
app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true); // allow curl or Postman
      if (allowedOrigins.includes(origin)) {
        console.log("✅ Allowed by CORS:", origin);
        callback(null, true);
      } else {
        console.warn("❌ Blocked by CORS:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// ✅ Middleware
app.use(express.json());



// ✅ Swagger Docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ✅ API Routes
app.use("/api", appRoutes);

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("Expense Tracker API is working perfectly 🚀");
});

// ✅ Log environment summary
console.log({
  PORT,
  FRONTEND_URL,
  DB_HOST: process.env.DB_HOST,
  DB_USER: process.env.DB_USER,
  DB_NAME: process.env.DB_NAME,
  DB_PASSWORD: process.env.DB_PASSWORD ? "***SET***" : "***MISSING***",
  JWT_SECRET: process.env.JWT_SECRET ? "***SET***" : "***MISSING***",
  MAIL_USER: process.env.MAIL_USER ? "***SET***" : "***MISSING***",
});

// ✅ Start Server with DB check
const startServer = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("🟢 MySQL connected successfully");
    connection.release();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📘 Swagger docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error("❌ App Start Failed:", error.message);
    process.exit(1);
  }
};

startServer();
