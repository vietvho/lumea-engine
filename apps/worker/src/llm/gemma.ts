import { GoogleGenAI } from "@google/genai";
import type { ScrapeResult, BrandIdentity } from "@lumea/types";

const apiKey = process.env["GOOGLE_AI_API_KEY"];
if (!apiKey) throw new Error("GOOGLE_AI_API_KEY environment variable is not set");

const client = new GoogleGenAI({
  apiKey,
  httpOptions: {
    timeout: 180000 // 3 minutes
  }
});
let MODEL = process.env["GEMMA_MODEL"] || "gemma-4-26b-a4b-it";
if (MODEL === "gemma-4-26b-a4b-it" || MODEL === "gemma-3-27b-it") {
  MODEL = "gemma-4-26b-a4b-it";
}

// ─── Brand Analysis Prompt ────────────────────────────────────────────────────

function buildPrompt(profile: ScrapeResult): string {
  const sampleCaptions = profile.recentPosts
    .slice(0, 5)
    .map((p, i) => {
      const safeCaption = Array.from(p.caption).slice(0, 200).join("");
      return `${i + 1}. ${safeCaption}`;
    })
    .join("\n");

  return `You are a world-class brand strategist analyzing a creator's Instagram presence to generate a brand identity JSON for their personal landing page.

## Creator Profile
- Handle: @${profile.handle}
- Username: ${profile.username}
- Bio: ${profile.bio || "(no bio provided)"}
- Followers: ${profile.followerCount?.toLocaleString() ?? "unknown"}
- External links: ${profile.externalLinks.join(", ") || "none"}

## Recent Post Captions
${sampleCaptions || "(no posts available)"}

## Your Task
Analyze the creator's niche, tone, and aesthetic. Generate a JSON brand identity with these exact fields:

{
  "niche": "string — specific niche (e.g. 'Luxury Travel', 'Plant-Based Cooking', 'Street Photography')",
  "tone": "one of: professional | playful | luxurious | edgy | warm | neutral",
  "palette": {
    "primary": "hex color — dominant brand color",
    "secondary": "hex color — supporting color",
    "accent": "hex color — CTA / highlight color",
    "background": "hex color — page background",
    "text": "hex color — main text",
    "textMuted": "hex color — secondary text"
  },
  "headingFont": "Google Font name — best for this creator's brand",
  "bodyFont": "Google Font name — clean readable body font",
  "fontStyle": "one of: serif | sans-serif | display | mono",
  "layoutStyle": "one of: editorial | minimal | bold | elegant | vibrant",
  "tagline": "string — 5-12 word brand tagline for this creator",
  "about": "string — 2-3 sentence rewritten bio in the creator's brand voice"
}

RULES:
- Return ONLY valid JSON, no markdown, no explanation
- Use sophisticated, non-generic colors (avoid plain red/blue/green)
- Match the palette to the creator's actual aesthetic
- The tagline should feel personal and memorable
- The about should feel natural, NOT AI-generated`;
}

// ─── Main Analyzer ────────────────────────────────────────────────────────────

export async function analyzeBrandIdentity(
  profile: ScrapeResult
): Promise<BrandIdentity> {
  console.log(`[Gemma] Analyzing brand identity for @${profile.handle}`);

  const prompt = buildPrompt(profile);

  try {
    const finalModelID = MODEL.startsWith("models/") ? MODEL : `models/${MODEL}`;
    const interaction = await client.interactions.create({
      model: finalModelID,
      input: prompt.normalize("NFC"),
      generation_config: {
        temperature: 0.7,
        top_p: 0.9,
        max_output_tokens: 1024,
      } as any
    });
    console.log(interaction);
    const textContent = interaction.outputs?.find(o => o.type === "text") as any;
    const text = textContent?.text?.trim() || "";
    console.log('final', text);

    // Strip markdown code fences if model wraps the JSON
    const jsonText = text
      .replace(/^```(?:json)?\n?/, "")
      .replace(/\n?```$/, "")
      .trim();

    let brandIdentity: BrandIdentity;
    try {
      brandIdentity = JSON.parse(jsonText) as BrandIdentity;
    } catch {
      console.error("[Gemma] Failed to parse JSON:", jsonText.slice(0, 300));
      throw new Error("LLM returned invalid JSON for brand identity");
    }

    console.log(
      `[Gemma] Brand: "${brandIdentity.niche}" | Tone: ${brandIdentity.tone} | Layout: ${brandIdentity.layoutStyle}`
    );

    return brandIdentity;
  } catch (err: any) {
    console.error("[Gemma Error]:", err);
    throw err;
  }
}
