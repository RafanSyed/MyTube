import "dotenv/config";
import app from "./app";
import { initDb } from "./db";

const port = Number(process.env.PORT || 3000);

async function main() {
  await initDb(); // connects + loads models

  app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });
}

main().catch((err) => {
  console.error("Fatal startup error:", err);
  process.exit(1);
});
