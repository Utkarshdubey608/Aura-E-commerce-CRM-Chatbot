import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import path from 'path';

// Load .env from repository root if present (cross-platform)
const repoRootEnv = path.resolve(__dirname, '..', '..', '.env');
try {
  dotenv.config({ path: repoRootEnv });
} catch (e) {
  // fallback to default dotenv behavior (process.cwd())
  dotenv.config();
}

// Extract only VITE_ variables from process.env
const envVars = Object.entries(process.env).reduce((acc, [key, val]) => {
  if (key.startsWith('VITE_')) {
    acc[`import.meta.env.${key}`] = JSON.stringify(val);
  }
  return acc;
}, {});

export default defineConfig({
  plugins: [react()],
  define: envVars,
});
