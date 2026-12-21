import { renameSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import brand from './brand.json';

const root = import.meta.dirname;

/** Fills {{name}}, {{slug}} and {{siteUrl}} in the HTML entries. deploy-cloudrun.ps1 sets SITE_URL. */
function brandHtml(): Plugin {
  const values: Record<string, string> = {
    name: brand.name,
    slug: brand.slug,
    siteUrl: (process.env.SITE_URL ?? '').replace(/\/+$/, ''),
  };
  return {
    name: 'brand-html',
    transformIndexHtml: {
      order: 'pre',
      handler: (html) => html.replace(/\{\{(\w+)\}\}/g, (match, key: string) => values[key] ?? match),
    },
  };
}

/** The dev server serves /play the same way nginx does in production. */
function cleanRoutes(): Plugin {
  return {
    name: 'clean-routes',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        if (req.url && /^\/play\/?(\?|$)/.test(req.url)) req.url = req.url.replace(/^\/play\/?/, '/play.html');
        next();
      });
    },
  };
}

/** The app opens straight into the game, so its index.html is the game page. */
function gameAsIndex(outDir: string): Plugin {
  return {
    name: 'game-as-index',
    apply: 'build',
    closeBundle: () => renameSync(resolve(root, outDir, 'play.html'), resolve(root, outDir, 'index.html')),
  };
}

/** Theme folder names are internal. The build stops if one of them reaches a public file name. */
function guardFileNames(): Plugin {
  return {
    name: 'guard-file-names',
    apply: 'build',
    generateBundle(_options, bundle) {
      const leaked = Object.keys(bundle).filter((file) => /ghibli/i.test(file));
      if (leaked.length > 0) this.error(`Internal theme id in public file names: ${leaked.join(', ')}`);
    },
  };
}

export default defineConfig(({ mode }) => {
  const forApp = mode === 'android';
  const outDir = forApp ? 'dist-android' : 'dist';
  const play = resolve(root, 'play.html');
  const input: Record<string, string> = forApp ? { play } : { landing: resolve(root, 'index.html'), play };

  return {
    appType: 'mpa',
    // public/ only holds landing page files, so the app bundle leaves it out.
    publicDir: forApp ? false : 'public',
    plugins: [brandHtml(), cleanRoutes(), guardFileNames(), ...(forApp ? [gameAsIndex(outDir)] : [])],
    build: {
      outDir,
      rollupOptions: { input },
    },
    server: { port: 5173 },
    test: { include: ['tests/**/*.test.ts'] },
  };
});
