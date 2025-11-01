const mysql = require("mysql2");


const pool = mysql.createPool({
  port: process.env.DB_PORT || 3306,
  host: process.env.DB_HOST  ,
  user: process.env.DB_USER ,
  password: process.env.DB_PASSWORD || "SwBtXAzZgUakdpLwiHaMXJxzDAnaDhOp",
  database: process.env.DB_NAME ,
  waitForConnections: true,
  connectionLimit: 10,  
  queueLimit: 0
});

module.exports = pool.promise();
