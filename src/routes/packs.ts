import { Router } from "express";
import Pack from "../db/models/Pack";

const router = Router();

router.get("/", async (_req, res) => {
  const packs = await Pack.findAll({ order: [["type", "ASC"], ["name", "ASC"]] });
  res.json({ packs });
});

router.post("/", async (req, res) => {
  const { type, name, data } = req.body;
  const pack = await Pack.create({ type, name, data });
  res.status(201).json({ pack });
});

export default router;
