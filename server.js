const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./utils/swagger");
const appRoutes = require("./routes/appRoutes.js");

const app = express();

// ✅ Environment Variables
const PORT = process.env.PORT || 5000;
const FRONTEND_URL =
  process.env.FRONTEND_URL ||
  "http://localhost:3000"; // fallback for local dev

// ✅ Allowed production frontend URL (your Railway frontend)
const PROD_FRONTEND = "https://expensetrackerfrontend-production.up.railway.app";

// ✅ Smart CORS handler
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Allow Postman, curl, etc.

      const allowed =
        origin.includes("localhost") ||
        origin.includes("proxy.rlwy.net") ||
        origin.includes("up.railway.app") || // allow Railway deployments
        origin === FRONTEND_URL ||
        origin === PROD_FRONTEND;

      if (allowed) {
        console.log("✅ CORS Allowed:", origin);
        callback(null, true);
      } else {
        console.warn("❌ CORS Blocked:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

app.use(express.json());

// ✅ Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ✅ API Routes
app.use("/api", appRoutes);

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("🚀 Expense Tracker API running perfectly with HTTPS & CORS!");
});

// ✅ Start Server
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
