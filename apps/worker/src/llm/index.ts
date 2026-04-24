import { GoogleGenAI, Type, Schema } from '@google/genai';
import { ScrapeResult, BrandIdentity } from '@lumea/types';

// Access your API key as an environment variable
const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_AI_API_KEY || '',
  httpOptions: {
    timeout: 180000 // Increase timeout to 3 minutes for slower Gemma models
  }
});

// Define structured schema for BrandIdentity
const brandIdentitySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    niche: {
      type: Type.STRING,
      description: "Descriptive label for the creator's industry or niche (e.g. 'Luxury Travel', 'Tech Education')"
    },
    tone: {
      type: Type.STRING,
      description: "Brand tone based on the user's bio and caption behavior. Must be one of professional, playful, luxurious, edgy, warm, neutral."
    },
    palette: {
      type: Type.OBJECT,
      properties: {
        primary: { type: Type.STRING, description: "Main vibrant color as a hex code, e.g. '#1a1a2e'" },
        secondary: { type: Type.STRING, description: "Secondary complementary hex code" },
        accent: { type: Type.STRING, description: "Accent action hex code" },
        background: { type: Type.STRING, description: "Main background hex code, usually very dark or very light" },
        text: { type: Type.STRING, description: "Primary text hex code providing high contrast" },
        textMuted: { type: Type.STRING, description: "Muted text hex code for subtle information" },
      },
      required: ["primary", "secondary", "accent", "background", "text", "textMuted"]
    },
    headingFont: { type: Type.STRING, description: "A Google Font name for headings, e.g. 'Playfair Display'" },
    bodyFont: { type: Type.STRING, description: "A Google Font name for body text, e.g. 'Inter'" },
    fontStyle: { type: Type.STRING, description: "Must be serif, sans-serif, display, or mono" },
    layoutStyle: { type: Type.STRING, description: "Must be editorial, minimal, bold, elegant, or vibrant" },
    tagline: { type: Type.STRING, description: "A catchy, short, and punchy tagline describing their offering." },
    about: { type: Type.STRING, description: "A beautifully rewritten paragraph expanding on their Instagram bio into a robust About section." },
  },
  required: ["niche", "tone", "palette", "headingFont", "bodyFont", "fontStyle", "layoutStyle", "tagline", "about"]
};

export async function analyzeBrandIdentity(profile: ScrapeResult): Promise<BrandIdentity> {

  let modelID = process.env["GEMMA_MODEL"] || "gemini-3-flash-preview";
  
  // Ensure the model ID is properly prefixed
  const finalModelID = modelID.startsWith("models/") ? modelID : `models/${modelID}`;

  const prompt = `
    Analyze the following Instagram creator's profile data and synthesize a comprehensive "Brand Identity" tailored to their niche.
    
    Creator Handle: @${profile.handle}
    Creator Username: ${profile.username}
    Bio: ${profile.bio}
    Post Captions: ${profile.recentPosts.map(p => p.caption).slice(0, 3).join(" | ")}

    Your task:
    1. Determine their primary niche and the overarching tone.
    2. Generate a cohesive UI color palette (using hex codes) that matches their brand vibe.
    3. Select professional Google Fonts for heading and body that pair beautifully.
    4. Provide a punchy tagline and an elaborated "About" marketing copy, expanding upon the short bio they provided.
  `;
  console.log(profile);
  console.log(prompt);

  try {
    const interaction = await ai.interactions.create({
      model: finalModelID,
      input: prompt,
      response_mime_type: "application/json",
      response_format: brandIdentitySchema,
      generation_config: {
        temperature: 0,
      }
    });
    console.log(interaction);
    const textContent = interaction.outputs?.find(o => o.type === "text") as any;
    const jsonStr = textContent?.text?.trim();
    if (!jsonStr) throw new Error("Empty response from AI");
    
    console.log(`[LLM] Received response (${jsonStr.length} chars)`);

    let brandIdentity: BrandIdentity;
    try {
      brandIdentity = JSON.parse(jsonStr);
    } catch (parseErr) {
      console.warn("[LLM] Standard JSON.parse failed, attempting to extract JSON block...");
      const start = jsonStr.indexOf('{');
      const end = jsonStr.lastIndexOf('}');
      if (start !== -1 && end !== -1 && end > start) {
        try {
          const cleanedJson = jsonStr.slice(start, end + 1);
          brandIdentity = JSON.parse(cleanedJson);
          console.log("[LLM] Successfully extracted and parsed JSON block.");
        } catch (innerErr) {
          console.error("[LLM] Extraction failed to yield valid JSON.");
          throw parseErr;
        }
      } else {
        throw parseErr;
      }
    }
    return brandIdentity;
  } catch (err: any) {
    console.error("[LLM Error Details]:", {
      message: err.message,
      stack: err.stack,
      model: finalModelID
    });
    throw new Error(`Failed LLM generation: ${err.message}`);
  }
}
