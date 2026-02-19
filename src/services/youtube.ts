import axios from "axios";

const BASE = "https://www.googleapis.com/youtube/v3";

function requireKey() {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error("Missing YOUTUBE_API_KEY");
  return key;
}

function parseIsoDurationToSeconds(iso: string): number {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  const h = m?.[1] ? Number(m[1]) : 0;
  const min = m?.[2] ? Number(m[2]) : 0;
  const s = m?.[3] ? Number(m[3]) : 0;
  return h * 3600 + min * 60 + s;
}

export type VideoCard = {
  videoId: string;
  title: string;
  channelId: string;
  channelTitle: string;
  thumbnailUrl: string;
  publishedAt: string;
  durationSec: number;
};

export async function fetchRecentVideoIdsForChannel(channelId: string, max = 8) {
  const key = requireKey();
  const { data } = await axios.get(`${BASE}/search`, {
    params: {
      key,
      part: "id",
      channelId,
      order: "date",
      type: "video",
      maxResults: max,
    },
  });

  const ids: string[] =
    (data.items || [])
      .map((it: any) => it?.id?.videoId)
      .filter((v: any) => typeof v === "string");

  return ids;
}

export async function fetchVideoCards(videoIds: string[]): Promise<VideoCard[]> {
  if (videoIds.length === 0) return [];
  const key = requireKey();

  const { data } = await axios.get(`${BASE}/videos`, {
    params: {
      key,
      part: "snippet,contentDetails,status",
      id: videoIds.join(","),
      maxResults: videoIds.length,
    },
  });

  const cards: VideoCard[] = [];

  for (const v of data.items || []) {
    const videoId = v.id as string;
    const sn = v.snippet;
    const cd = v.contentDetails;
    const st = v.status;

    if (!videoId || !sn || !cd || !st) continue;

    // must be embeddable to play inside your app
    if (st.embeddable !== true) continue;

    const durationSec = parseIsoDurationToSeconds(cd.duration || "PT0S");
    if (durationSec <= 60) continue; // no shorts

    const thumb =
      sn.thumbnails?.high?.url ||
      sn.thumbnails?.medium?.url ||
      sn.thumbnails?.default?.url ||
      "";

    cards.push({
      videoId,
      title: sn.title || "",
      channelId: sn.channelId || "",
      channelTitle: sn.channelTitle || "",
      thumbnailUrl: thumb,
      publishedAt: sn.publishedAt || "",
      durationSec,
    });
  }

  return cards;
}

export async function searchYouTubeVideoIds(query: string, max = 12) {
  const key = requireKey();
  const { data } = await axios.get(`${BASE}/search`, {
    params: {
      key,
      part: "id",
      q: query,
      type: "video",
      maxResults: max,
      safeSearch: "strict",
    },
  });

  const ids: string[] =
    (data.items || [])
      .map((it: any) => it?.id?.videoId)
      .filter((v: any) => typeof v === "string");

  return ids;
}

