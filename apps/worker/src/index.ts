import { createWorker } from './lib/queue.js';
import { setCache, getCache } from './lib/redis.js';
import { scrapeInstagramProfile } from './scraper/index.js';
import { analyzeBrandIdentity } from './llm/gemma.js';
import { db, creators, sites } from '@lumea/db';
import { uploadImageFromUrl } from './lib/storage.js';

console.log('[Worker] Starting Lumea Next.js background worker...');

// This is where the core logic of scraping -> LLM -> DB goes.
const processJob = async (job: any) => {
  const { handle, jobId, userId } = job.data;
  console.log(`[Worker] Started processing handle: ${handle} (User: ${userId})`);

  try {
    // --- PHASE 1: Playwright Scraping ---
    await setCache(`job:${jobId}:progress`, { step: 'scraping', status: 'processing' });

    // Check if we already scraped this within the last 6h
    const scrapeCacheKey = `scrape:${handle}`;
    let profileData = await getCache(scrapeCacheKey);

    if (profileData) {
      console.log(`[Worker] Phase 1 Cache HIT for ${handle}`);
    } else {
      console.log(`[Worker] Phase 1 Cache MISS. Initiating scraper for ${handle}...`);
      profileData = await scrapeInstagramProfile(handle);
      await setCache(scrapeCacheKey, profileData, 60 * 60 * 6); // 6 hours TTL
    }

    // --- PHASE 2: LLM Brand Analysis ---
    await setCache(`job:${jobId}:progress`, { step: 'analyzing', status: 'processing' });

    const brandCacheKey = `brand:${handle}`;
    let brandIdentity = await getCache(brandCacheKey);

    if (brandIdentity) {
      console.log(`[Worker] Phase 2 Cache HIT for ${handle}`);
    } else {
      console.log(`[Worker] Phase 2 Cache MISS. Initiating Gemini Flash analysis for ${handle}...`);
      brandIdentity = await analyzeBrandIdentity(profileData);
      await setCache(brandCacheKey, brandIdentity, 60 * 60 * 24); // 24 hours TTL
    }

    // --- PHASE 3: Persist & Publish ---
    await setCache(`job:${jobId}:progress`, { step: 'saving', status: 'processing' });

    // Image Uploads (to permanent storage)
    console.log(`[Worker] Uploading images to permanent storage for ${handle}...`);
    const [localAvatarUrl, localPosts] = await Promise.all([
      uploadImageFromUrl(profileData.avatarUrl, `${handle}/avatar.jpg`),
      Promise.all(profileData.recentPosts.map(async (post: any, index: number) => ({
        ...post,
        imageUrl: await uploadImageFromUrl(post.imageUrl, `${handle}/post-${index}.jpg`)
      })))
    ]);

    // Drizzle Save
    const [creator] = await db.insert(creators).values({
      handle,
      username: profileData.username,
      bio: profileData.bio,
      avatarUrl: localAvatarUrl || profileData.avatarUrl,
      externalLinks: profileData.externalLinks,
      scrapedAt: new Date(profileData.scrapedAt),
    }).onConflictDoUpdate({
      target: creators.handle,
      set: {
        username: profileData.username,
        bio: profileData.bio,
        avatarUrl: localAvatarUrl || profileData.avatarUrl,
        externalLinks: profileData.externalLinks,
        scrapedAt: new Date(profileData.scrapedAt),
        updatedAt: new Date(),
      }
    }).returning();

    const formattedLinks = profileData.externalLinks.map((link: string) => ({ label: 'Link', url: link }));

    const siteDataPayload = {
      userId,
      creatorId: creator.id,
      slug: handle.toLowerCase(),
      brandIdentity,
      palette: brandIdentity.palette,
      sections: [{ type: 'hero' as const, order: 1, visible: true }, { type: 'content-grid' as const, order: 2, visible: true }],
      links: formattedLinks,
      posts: localPosts,
      publishedAt: new Date(),
    };

    await db.insert(sites).values(siteDataPayload).onConflictDoUpdate({
      target: sites.slug,
      set: { ...siteDataPayload, updatedAt: new Date() }
    });
    console.log(`[Worker] Finished Phase 3 (DB Save) for ${handle}`);

    // Set Final Job State
    await setCache(`job:${jobId}:progress`, { step: 'done', status: 'done', siteUrl: `/${handle}` });

    // Cache the full output to serve the final Next.js endpoint quickly
    await setCache(`site:${handle}`, {
      handle,
      username: profileData.username,
      avatarUrl: localAvatarUrl || profileData.avatarUrl,
      brandIdentity,
      palette: brandIdentity.palette,
      links: formattedLinks,
      posts: localPosts,
      publishedAt: new Date().toISOString()
    }, 60 * 60);

    return { success: true, handle };
  } catch (err: any) {
    console.error(`[Worker] Error processing handle ${handle}:`, err);
    await setCache(`job:${jobId}:progress`, { step: 'done', status: 'failed', reason: err.message });
    throw err;
  }
};

const worker = createWorker(processJob);

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('Shutting down worker...');
  await worker.close();
  process.exit(0);
});
