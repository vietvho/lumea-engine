import { db, creators, jobs } from "@lumea/db";
import { connection } from "../apps/worker/src/lib/redis.js";
import { supabase } from "../apps/worker/src/lib/storage.js";
import { eq } from "drizzle-orm";

async function cleanupHandle(handle: string) {
  const cleanHandle = handle.replace(/^@/, "").toLowerCase().trim();
  console.log(`[Cleanup] Cleaning up data for @${cleanHandle}...`);

  try {
    // 1. Delete from DB
    console.log(`[Cleanup] Deleting from database...`);
    const resultCreators = await db.delete(creators).where(eq(creators.handle, cleanHandle)).returning();
    const resultJobs = await db.delete(jobs).where(eq(jobs.handle, cleanHandle)).returning();
    
    console.log(`[Cleanup] Deleted ${resultCreators.length} creator records and ${resultJobs.length} job records.`);

    // 2. Delete from Redis Cache
    console.log(`[Cleanup] Deleting from Redis...`);
    // Search for keys related to the handle
    const keys = await connection.keys(`*${cleanHandle}*`);
    if (keys.length > 0) {
      console.log(`[Cleanup] Found ${keys.length} keys in Redis: ${keys.join(', ')}`);
      await connection.del(...keys);
      console.log(`[Cleanup] Deleted keys from Redis.`);
    } else {
      console.log(`[Cleanup] No matching keys found in Redis for "${cleanHandle}".`);
    }

    // Also look for specific patterns from the worker index
    const specificKeys = [
      `scrape:${cleanHandle}`,
      `brand:${cleanHandle}`,
      `site:${cleanHandle}`
    ];
    for (const key of specificKeys) {
      const exists = await connection.exists(key);
      if (exists) {
        await connection.del(key);
        console.log(`[Cleanup] Explicitly deleted key: ${key}`);
      }
    }

    // 3. Delete from Supabase Storage
    console.log(`[Cleanup] Deleting from Supabase Storage...`);
    const { data: listData, error: listError } = await supabase.storage
      .from('creators')
      .list(cleanHandle);
    
    if (listData && listData.length > 0) {
      console.log(`[Cleanup] Found ${listData.length} files in storage for "${cleanHandle}". Deleting...`);
      const paths = listData.map(f => `${cleanHandle}/${f.name}`);
      const { error: delError } = await supabase.storage.from('creators').remove(paths);
      if (delError) console.error(`[Cleanup] Storage deletion error:`, delError);
      else console.log(`[Cleanup] Deleted ${listData.length} files from storage.`);
    } else {
      console.log(`[Cleanup] No files found in storage.`);
    }

  } catch (error) {
    console.error(`[Cleanup] Error during cleanup:`, error);
    throw error;
  }
}

const handle = process.argv[2];
if (!handle) {
  console.error("Please provide a handle as an argument.");
  process.exit(1);
}

cleanupHandle(handle)
  .then(() => {
    console.log("[Cleanup] Finished.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[Cleanup] Failed:", err);
    process.exit(1);
  });
