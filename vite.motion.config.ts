import { copyFile, mkdir, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { defineConfig, type UserConfig } from 'vite';
import { profile, projects } from './src/content';
import { redirectPage, renderPage, type MediaMap } from './motion/template';

const repo = dirname(fileURLToPath(import.meta.url));
const root = resolve(repo, 'motion');
const publicDir = resolve(root, '.media');

/** Addresses the previous site published; each now redirects into the single page. */
export const OLD_ROUTES = ['pop', 'tide', 'kiln', 'studio', 'phone', 'manual', 'classic', 'film', 'graph', 'editions'];

async function exists(path: string): Promise<boolean> {
  try { await stat(path); return true; } catch { return false; }
}

async function buildMedia(): Promise<MediaMap> {
  const resume = resolve(publicDir, profile.resumePath.slice(1));
  await mkdir(dirname(resume), { recursive: true });
  await mkdir(resolve(publicDir, 'shots'), { recursive: true });
  await copyFile(resolve(repo, 'public', profile.resumePath.slice(1)), resume);
  await copyFile(resolve(repo, 'public/favicon.svg'), resolve(publicDir, 'favicon.svg'));
  const media: MediaMap = {};
  await Promise.all(projects.flatMap((p) => p.shots.map(async (shot, i) => {
    const name = `shots/${p.id}-${i}.webp`;
    const out = resolve(publicDir, name);
    const meta = (await exists(out))
      ? await sharp(out).metadata()
      : await sharp(resolve(repo, 'src/assets/projects', shot.file))
        .resize({ width: shot.kind === 'phone' ? 560 : 1280, withoutEnlargement: true })
        .webp({ quality: 78 })
        .toFile(out);
    media[shot.file] = { src: name, width: meta.width ?? 1280, height: meta.height ?? 800 };
  })));
  return media;
}

export default defineConfig(async (): Promise<UserConfig> => {
  const media = await buildMedia();
  let base = '/';
  return {
    root,
    publicDir,
    appType: 'mpa',
    server: { host: '127.0.0.1', port: 4350, strictPort: true, fs: { allow: [repo] } },
    preview: { host: '127.0.0.1', port: 4351, strictPort: true },
    build: {
      outDir: resolve(repo, 'dist-motion'),
      emptyOutDir: true,
      chunkSizeWarningLimit: 700,
      rolldownOptions: { input: { index: resolve(root, 'index.html') } },
    },
    plugins: [{
      name: 'vbs-descent',
      configResolved(config) { base = config.base; },
      transformIndexHtml: {
        order: 'pre',
        handler(html) { return html.includes('<!-- vbs-descent -->') ? renderPage(base, media) : html; },
      },
      generateBundle() {
        for (const route of OLD_ROUTES) this.emitFile({ type: 'asset', fileName: `${route}/index.html`, source: redirectPage(base) });
        for (const p of projects) this.emitFile({ type: 'asset', fileName: `work/${p.id}/index.html`, source: redirectPage(`${base}#p-${p.id}`) });
      },
    }],
  };
});
