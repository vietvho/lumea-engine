import { db, creators } from '@lumea/db';
import { desc } from 'drizzle-orm';

async function main() {
  const latestCreators = await db.select().from(creators).orderBy(desc(creators.createdAt)).limit(1);
  console.log('Latest Creator in DB:', JSON.stringify(latestCreators, null, 2));
}

main().catch(console.error);
