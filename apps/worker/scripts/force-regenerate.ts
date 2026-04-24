import { db, creators, sites } from '@lumea/db';
import { eq } from 'drizzle-orm';
import { Redis } from 'ioredis';

const handle = 'TheParkgateHotel';

async function cleanup() {
  console.log(`Cleaning up data for ${handle}...`);

  // 1. Clear Redis
  const redis = new Redis(process.env.REDIS_URL || 'redis://localhost:6379');
  const keys = await redis.keys(`*:${handle}*`);
  if (keys.length > 0) {
    await redis.del(...keys);
    console.log(`Cleared ${keys.length} Redis keys.`);
  }
  await redis.quit();

  // 2. Delete from DB
  await db.delete(creators).where(eq(creators.handle, handle));
  // Note: 'sites' will be deleted via CASCADE from 'creators'
  
  console.log(`Deleted ${handle} from database.`);
  console.log('Done! You can now re-generate the site.');
}

cleanup().catch(console.error);
