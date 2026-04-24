import { Queue } from 'bullmq';
import { connection } from '../apps/worker/src/lib/redis.js';

const jobQueue = new Queue('site-generation', { connection });

async function retryFailed() {
  const active = await jobQueue.getActive();
  console.log(`[Retry] Found ${active.length} active jobs.`);
  for (const job of active) {
    console.log(`[Retry] Force-removing active job ${job.id} and re-adding to queue...`);
    const data = job.data;
    const name = job.name;
    await job.remove();
    await jobQueue.add(name, data, { jobId: job.id });
  }

  const failed = await jobQueue.getFailed();
  console.log(`[Retry] Found ${failed.length} failed jobs.`);
  
  if (failed.length === 0) {
    console.log("[Retry] No failed jobs to retry.");
    return;
  }

  for (const job of failed) {
    console.log(`[Retry] Retrying job ${job.id} (Handle: ${job.data?.handle})...`);
    await job.retry();
  }
}

retryFailed()
  .then(() => {
    console.log("[Retry] Done.");
    process.exit(0);
  })
  .catch((err) => {
    console.error("[Retry] Failed:", err);
    process.exit(1);
  });
