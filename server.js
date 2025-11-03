const express = require("express");
const cors = require("cors");
const pool = require("./config/db");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./utils/swagger");

// Centralized routes
const appRoutes = require("./routes/appRoutes.js");

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
  origin: "http://localhost:3000",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true
}));

// Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// API routes
app.use("/api", appRoutes);

// Health check
app.get("/", (req, res) => res.send("Expense Tracker API is working perfectly"));

const PORT = process.env.PORT || 5000;

console.log({
  
  APP_PORT: process.env.APP_PORT,
  DB_HOST: process.env.DB_HOST,
  DB_USER: process.env.DB_USER,
  DB_NAME: process.env.DB_NAME,
  DB_PASSWORD: process.env.DB_PASSWORD ? "***SET***" : "***MISSING***",
  JWT_SECRET: process.env.JWT_SECRET ? "***SET***" : "***MISSING***",
  MAIL_USER: process.env.MAIL_USER ? "***SET***" : "***MISSING***",
});

const startServer = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("MySQL connected successfully");
    connection.release();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`Swagger docs: http://localhost:${PORT}/api-docs`);
    });
  } catch (error) {
    console.error("App Start Failed", error.message);
    process.exit(1);
  }
};

startServer();
