import { Queue } from 'bullmq';
import { connection } from '../apps/worker/src/lib/redis.js';

const jobQueue = new Queue('site-generation', { connection });

async function checkFailed() {
  const failed = await jobQueue.getFailed();
  const lastJob = failed.find(j => j.data.handle === 'tylerboeclothing');
  if (lastJob) {
    console.log(`[Check] Found failed job for tylerboeclothing: ${lastJob.id}`);
    console.log(`[Check] Reason: ${lastJob.failedReason}`);
  } else {
    console.log(`[Check] No failed job found for tylerboeclothing.`);
  }
}

checkFailed().then(() => process.exit(0)).catch(console.error);
