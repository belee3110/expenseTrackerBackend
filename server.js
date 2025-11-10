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

// ✅ Smart CORS handler for Railway dynamic URLs
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow local dev or tools without origin (e.g., Postman)
      if (!origin) return callback(null, true);

      // Allow local frontend and Railway frontend
      const allowed =
        origin.includes("localhost") ||
        origin.includes("proxy.rlwy.net") || // allow Railway proxy URLs
        origin === FRONTEND_URL;

      if (allowed) {
        console.log("✅ Allowed by CORS:", origin);
        callback(null, true);
      } else {
        console.warn("❌ Blocked by CORS:", origin);
        callback(new Error("Not allowed by CORS"));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
);

app.use(express.json());

// ✅ Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ✅ Routes
app.use("/api", appRoutes);

// ✅ Health Check
app.get("/", (req, res) => {
  res.send("Expense Tracker API is working perfectly 🚀");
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
