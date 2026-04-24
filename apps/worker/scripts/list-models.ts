import { GoogleGenAI } from '@google/genai';

/**
 * Script to list available Gemini models using the @google/genai SDK.
 * Run with: npx tsx --env-file=../../.env scripts/list-models.ts
 */
async function main() {
  const apiKey = process.env.GOOGLE_AI_API_KEY;
  
  if (!apiKey) {
    console.error('❌ Error: GOOGLE_AI_API_KEY environment variable is not set.');
    console.log('Please ensure your .env file contains the key or export it in your shell.');
    process.exit(1);
  }

  console.log('🔗 Initializing GoogleGenAI SDK...');
  const ai = new GoogleGenAI({ apiKey });

  try {
    console.log('📂 Fetching model list...');
    const pager = await ai.models.list();
    
    console.log('\n✨ Available Models:');
    console.log('------------------');

    // Pager is an AsyncIterable, so we can use for-await-of
    let count = 0;
    for await (const model of pager) {
      const displayName = model.displayName || 'No display name';
      console.log(`🔹 Name: ${model.name}`);
      console.log(`   Display: ${displayName}`);
      console.log(`   Description: ${model.description?.slice(0, 80)}...`);
      console.log('------------------');
      count++;
    }

    console.log(`\n✅ Successfully listed ${count} models.`);
  } catch (error: any) {
    console.error('❌ Failed to list models:');
    if (error.status) {
      console.error(`   Status: ${error.status}`);
    }
    console.error(`   Message: ${error.message}`);
    
    if (error.message.includes('API key not valid')) {
      console.log('\n💡 Tip: Check if your GOOGLE_AI_API_KEY is correct and has access to the Gemini API.');
    }
  }
}

main().catch(err => {
  console.error('Unhandled Exception:', err);
  process.exit(1);
});
