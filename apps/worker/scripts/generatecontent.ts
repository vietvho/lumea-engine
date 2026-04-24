import { GoogleGenAI } from '@google/genai';
import { setCache, getCache } from '../src/lib/redis.js';
import { analyzeBrandIdentity } from '../src/llm/gemma.js';
import profileData from './object-test.js';
/**
 * Script to list available Gemini models using the @google/genai SDK.
 * Run with: npx tsx --env-file=../../.env scripts/list-models.ts
 */
async function main() {
  // const apiKey = process.env.GOOGLE_AI_API_KEY;
  console.log(`[Worker] Phase 2 Cache MISS. Initiating Gemini Flash analysis for  test...`);
  const handle = "testnew2";

  const brandCacheKey = `brand:${handle}`;
  let brandIdentity = await getCache(brandCacheKey);

  if (brandIdentity) {
    console.log(`[Worker] Phase 2 Cache HIT for ${handle}`);
  } else {
    console.log(`[Worker] Phase 2 Cache MISS. Initiating Gemini Flash analysis for ${handle}...`);
    brandIdentity = await analyzeBrandIdentity(profileData);
    await setCache(brandCacheKey, brandIdentity, 60 * 60 * 24); // 24 hours TTL
  }
  console.log('outsite', handle, brandIdentity);

}

main().catch(err => {
  console.error('Unhandled Exception:', err);
  process.exit(1);
});
