// Memuat modul aplikasi lewat Vite (menangani import.meta.env) dalam mode demo, tanpa membaca .env asli.
import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function loadApp() {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => mem.get(k) ?? null,
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  const server = await createServer({
    root: fileURLToPath(new URL('..', import.meta.url)),
    configFile: false,
    envDir: mkdtempSync(join(tmpdir(), 'lentera-env-')),
    logLevel: 'silent',
    server: { middlewareMode: true, hmr: false, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  return { load: (p) => server.ssrLoadModule(p), close: () => server.close(), mem };
}
