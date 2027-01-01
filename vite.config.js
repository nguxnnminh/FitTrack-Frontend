import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';

const localFiles = readdirSync(new URL('./public/gymvisual/', import.meta.url));
const gifIds = localFiles.filter(name => name.endsWith('.gif')).map(name => name.slice(0, -4));

export default defineConfig({
  define: {
    'import.meta.env.VITE_GYM_VISUAL_IDS': JSON.stringify(gifIds),
  },
  server: {
    host: '127.0.0.1',
    proxy: {
      '/actuator/health': 'http://127.0.0.1:8080',
      '/api': 'http://127.0.0.1:8080',
    },
  },
});
