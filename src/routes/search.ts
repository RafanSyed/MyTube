import { Router } from "express";
import { classifySearchQuery } from "../services/classifier";
import { searchYouTubeVideoIds, fetchVideoCards } from "../services/youtube";

const router = Router();

router.post("/", async (req, res) => {
  const query = String(req.body?.query || "").trim();
  if (!query) return res.status(400).json({ error: "Missing query" });

  const decision = await classifySearchQuery(query);

  if (decision === "BLOCK") {
    return res.json({ blocked: true, reason: "Query blocked by policy." });
  }

  const ids = await searchYouTubeVideoIds(query, 12);
  const videos = await fetchVideoCards(ids);

  res.json({ blocked: false, videos });
});

export default router;
