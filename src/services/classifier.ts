import OpenAI from "openai";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function classifySearchQuery(query: string): Promise<"ALLOW" | "BLOCK"> {
  if (!process.env.OPENAI_API_KEY) throw new Error("Missing OPENAI_API_KEY");

  const resp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0,
    messages: [
      {
        role: "system",
        content:
          "You are a strict content safety filter for YouTube search queries. Reply with ONLY 'ALLOW' or 'BLOCK'. Block porn, nudity, explicit sexual content, fetish terms, hentai, and anything clearly unsafe for a productivity-focused user.",
      },
      { role: "user", content: query },
    ],
    max_tokens: 1,
  });

  const out = resp.choices[0]?.message?.content?.trim().toUpperCase();
  return out === "ALLOW" ? "ALLOW" : "BLOCK";
}
