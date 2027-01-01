import { defineConfig } from 'vite';
import { resolve } from 'node:path';
// TEST_STUBS swaps the two online services for local stand-ins, for tests only
export default defineConfig({
  build: { chunkSizeWarningLimit: 4000 },
  resolve: { alias: process.env.TEST_STUBS ? { '@clerk/clerk-js/no-rhc': resolve('tests/stub-clerk.js'), '@supabase/supabase-js': resolve('tests/stub-supabase.js') } : {} }
});
