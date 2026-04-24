import { db, sites } from '@lumea/db';
import { eq } from 'drizzle-orm';

async function check() {
  const handle = 'tylerboeclothing';
  const s = await db.select().from(sites).where(eq(sites.slug, handle));
  console.log(s.length > 0 ? 'SUCCESS: Site found' : 'PENDING: Site not found');
}

check().then(() => process.exit(0)).catch(console.error);
