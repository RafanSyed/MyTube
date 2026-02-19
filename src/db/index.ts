import { Sequelize } from "sequelize";
import dotenv from "dotenv";
dotenv.config();

const isProd = process.env.NODE_ENV === "production";

const CORE_DB = isProd
  ? new Sequelize(process.env.DATABASE_URL as string, {
      dialect: "postgres",
      logging: false,
      dialectOptions: {
        ssl: { require: true, rejectUnauthorized: false },
      },
    })
  : new Sequelize(
      process.env.DB_NAME || "mytube",
      process.env.DB_USER || "rafansyed",      // ✅ important: NOT postgres
      process.env.DB_PASSWORD || "password",           // local often blank unless you set it
      {
        host: process.env.DB_HOST || "127.0.0.1",
        port: Number(process.env.DB_PORT) || 5432,
        dialect: "postgres",
        logging: false,
      }
    );

export async function initDb() {
  await CORE_DB.authenticate();
  // Load models so they're registered
  await import("./models/Pack");
  console.log("✅ DB connected + models loaded");
}

export default CORE_DB;
