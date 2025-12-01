// server.js
const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./utils/swagger");
const appRoutes = require("./routes/appRoutes");

const { connectMongo, checkMongoConnection } = require("./config/mongo");
const logger = require("./utils/logger");

const app = express();

// --------------------------------------------------
// 🌍 Environment Variables
// --------------------------------------------------
const PORT = process.env.PORT || 5000;

const PROD_FRONTEND = "https://expensetrackerfrontend-production.up.railway.app";

// --------------------------------------------------
// 🔐 Smart CORS Handler for Railway
// --------------------------------------------------
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true); // Allow mobile apps, curl, postman

      const allowedOrigins = [
        "http://localhost:3000",
        PROD_FRONTEND,
      ];

      const isAllowed =
        allowedOrigins.includes(origin) ||
        /\.up\.railway\.app$/.test(origin) ||
        /\.proxy\.rlwy\.net(:\d+)?$/.test(origin);

      // if (isAllowed) {
      //   logger.info(`CORS Allowed: ${origin}`, { endpoint: "CORS" });
      //   callback(null, true);
      // } else {
      //   logger.warn(`CORS Blocked: ${origin}`, { endpoint: "CORS" });
      //   callback(new Error("Not allowed by CORS"));
      // }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  })
  
);

// --------------------------------------------------
// 🧩 Middleware
// --------------------------------------------------
app.use(express.json());

// --------------------------------------------------
// 📘 Swagger Docs
// --------------------------------------------------
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// --------------------------------------------------
// 🔗 API Routes
// --------------------------------------------------
app.use("/api", appRoutes);

// --------------------------------------------------
// ❤️ Health Check Endpoint
// --------------------------------------------------
app.get("/health", async (req, res) => {
  // ---- MySQL Check ----
  let mysqlStatus = "disconnected";

  try {
    const connection = await pool.getConnection();
    connection.release();
    mysqlStatus = "connected";
  } catch (err) {
    mysqlStatus = "error: " + err.message;
  }

  // ---- MongoDB Check ----
  const mongoStatus = checkMongoConnection() ? "connected" : "disconnected";

  return res.json({
    status: "ok",
    mysql: mysqlStatus,
    mongo: mongoStatus,
    uptime: process.uptime() + " seconds",
    timestamp: new Date(),
  });
});

// --------------------------------------------------
// 🚀 START SERVER
// --------------------------------------------------
const startServer = async () => {
  try {
    // -----------------------------------------  
    // 🔵 CONNECT TO MONGO
    // -----------------------------------------
    await connectMongo();

    if (!checkMongoConnection()) {
      logger.error("❌ MongoDB Health Check Failed");
      process.exit(1);
    }

    logger.info("MongoDB Connected Successfully");

    // -----------------------------------------  
    // 🟢 CONNECT TO MYSQL
    // -----------------------------------------
    const connection = await pool.getConnection();
    logger.info("MySQL Connected Successfully");
    connection.release();

    // -----------------------------------------  
    // 🚀 START EXPRESS
    // -----------------------------------------
    app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📘 Swagger Docs → http://localhost:${PORT}/api-docs`);
    });

  } catch (error) {
    logger.error("❌ App Startup Failed: " + error.message);
    process.exit(1);
  }
};

startServer();
