import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey || supabaseServiceKey === 'your-service-role-key-here') {
  console.warn('[Storage] Supabase credentials missing. Image uploads will be skipped.');
}

export const supabase = createClient(supabaseUrl, supabaseServiceKey);

export async function uploadImageFromUrl(url: string, path: string): Promise<string | null> {
  try {
    if (!supabaseUrl || !supabaseServiceKey || supabaseServiceKey === 'your-service-role-key-here') {
      return url; // Fallback to original URL if storage not configured
    }

    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
    
    const blob = await response.blob();
    const buffer = Buffer.from(await blob.arrayBuffer());

    const { data, error } = await supabase.storage
      .from('creators') // Assuming bucket is 'creators'
      .upload(path, buffer, {
        contentType: response.headers.get('content-type') || 'image/jpeg',
        upsert: true,
      });

    if (error) throw error;

    // Get public URL
    const { data: publicUrlData } = supabase.storage
      .from('creators')
      .getPublicUrl(path);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.error(`[Storage] Upload failed for ${url}:`, err);
    return url; // Fallback
  }
}
