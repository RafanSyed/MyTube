import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import packsRouter from "./routes/packs";
import healthRouter from "./routes/health";
import feedRouter from "./routes/feed";
import searchRouter from "./routes/search";

const app = express();

app.use(helmet());
app.use(cors());
app.use(express.json({ limit: "1mb" }));
app.use(morgan("dev"));

app.use("/health", healthRouter);
app.use("/packs", packsRouter);
app.use("/feed", feedRouter);
app.use("/search", searchRouter);

app.get("/", (_req, res) => {
  res.json({ ok: true, name: "safetube-backend" });
});

export default app;
