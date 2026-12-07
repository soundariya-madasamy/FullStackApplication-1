import "dotenv/config";

import pool from "./config/db.js";
import app from "./app.js";

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await pool.query("select 1");
    console.log("Connection successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Database connection failed:", error);
    process.exit(1);
  }
}

startServer();
