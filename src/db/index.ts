import { Sequelize } from "sequelize";

export const sequelize = new Sequelize(
  process.env.DATABASE_URL ||
    `postgres://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`,
  {
    dialect: "postgres",
    logging: false,
  }
);

export async function initDb() {
  await sequelize.authenticate();
  console.log("✅ DB connected");
}
