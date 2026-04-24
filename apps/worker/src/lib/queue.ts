import { Worker, Queue } from 'bullmq';
import { connection } from './redis.js';

export const jobQueue = new Queue('site-generation', { connection });

export const createWorker = (processor: (job: any) => Promise<any>) => {
  const worker = new Worker('site-generation', processor, { connection });

  worker.on('completed', (job) => {
    console.log(`[Worker] Job ${job.id} completed!`);
  });

  worker.on('failed', (job, err) => {
    console.error(`[Worker] Job ${job?.id} failed:`, err);
  });

  return worker;
};
