const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./utils/swagger");
const appRoutes = require("./routes/appRoutes.js");

const app = express();

// ✅ Environment Variables
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:3000";
const PROD_FRONTEND = "https://expensetrackerfrontend-production.up.railway.app";

// ✅ Smart CORS Handler — works for local + Railway
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Allow Postman, curl, etc.

      const allowedOrigins = [
        "http://localhost:3000",
        PROD_FRONTEND,
      ];

      const isAllowed =
        allowedOrigins.includes(origin) ||
        /\.up\.railway\.app$/.test(origin) || // allow all Railway frontend subdomains
        /\.proxy\.rlwy\.net(:\d+)?$/.test(origin); // allow all proxy Railway backend URLs

      if (isAllowed) {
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

// ✅ Middleware
app.use(express.json());

// ✅ Swagger UI
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ✅ API Routes
app.use("/api", appRoutes);

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("🚀 Expense Tracker API running perfectly with HTTPS & CORS!");
});

// ✅ Start Server Function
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

// ✅ Start Server
startServer();
