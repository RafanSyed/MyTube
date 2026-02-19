import { Router } from "express";
import Pack from "../db/models/Pack";
import { fetchRecentVideoIdsForChannel, fetchVideoCards } from "../services/youtube";

const router = Router();

router.post("/", async (_req, res) => {
  const packs = await Pack.findAll({ where: { type: "CHANNEL_PACK" } });

  const channelIds = Array.from(
    new Set(
      packs.flatMap((p: any) => (p.data?.channels as string[]) ?? [])
    )
  ).filter(Boolean);

  if (channelIds.length === 0) {
    return res.json({ videos: [], note: "No channels in CHANNEL_PACKs yet." });
  }

  const idLists = await Promise.all(
    channelIds.map((cid) => fetchRecentVideoIdsForChannel(cid, 6))
  );

  const allIds = Array.from(new Set(idLists.flat())).slice(0, 50);

  const videos = await fetchVideoCards(allIds);

  videos.sort((a, b) => (b.publishedAt || "").localeCompare(a.publishedAt || ""));

  res.json({ videos });
});

export default router;
