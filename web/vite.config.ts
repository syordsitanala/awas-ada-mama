import { readFileSync, renameSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import brand from './brand.json';
import { PAGE_WORDS, type Language, type Words } from './src/landing/copy/page';

const root = import.meta.dirname;

/**
 * The name as big letters for the landing page: one line per word, each painted three times (outline, white rim, colour)
 * because an outline must stay behind every letter of its line.
 */
function logoHtml(): string {
  const lines = [brand.name.split(' ')[0], brand.name.split(' ').slice(1).join(' ')].filter(Boolean);
  const letters = (line: string) =>
    [...line.toUpperCase()]
      .map((letter, i) => `<i style="--i:${i}">${letter === ' ' ? '&nbsp;' : letter}</i>`)
      .join('');
  const layers = (line: string) =>
    ['outline', 'rim', 'colour'].map((name) => `<b class="${name}">${letters(line)}</b>`);
  const lineHtml = (line: string) =>
    `<span class="logo-line" style="--n:${line.length}">${layers(line).join('')}</span>`;
  return `<span class="logo" aria-hidden="true">${lines.map(lineHtml).join('')}</span>`;
}

/** What stands between double braces in the pages. deploy-cloudrun.ps1 sets SITE_URL. */
const BRAND: Record<string, string> = {
  name: brand.name,
  slug: brand.slug,
  logo: logoHtml(),
  siteUrl: (process.env.SITE_URL ?? '').replace(/\/+$/, ''),
};

/** Fills in the pages. The landing page exists once, in index.html, and en.html is the same page in English. */
function pageWords(): Plugin {
  return {
    name: 'page-words',
    transformIndexHtml: {
      order: 'pre',
      handler(html, { path }) {
        const language: Language = path === '/en.html' ? 'en' : 'id';
        const words: Record<string, Words> = PAGE_WORDS;
        const fill = (text: string): string =>
          text.replace(/\{\{(\w+)\}\}/g, (_match, key: string) => {
            const value = BRAND[key] ?? words[key]?.[language];
            if (value === undefined) throw new Error(`Nothing to put in {{${key}}} of ${path}`);
            return fill(value);
          });
        return fill(language === 'en' ? readFileSync(resolve(root, 'index.html'), 'utf8') : html);
      },
    },
  };
}

/** The dev server serves /play and /en the same way nginx does in production. */
function cleanRoutes(): Plugin {
  return {
    name: 'clean-routes',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        req.url = req.url?.replace(/^\/(play|en)\/?(?=\?|$)/, '/$1.html');
        next();
      });
    },
  };
}

/** The app opens straight into the game: its index.html is the game page, without the links meant for browsers. */
function gameAsIndex(outDir: string): Plugin {
  return {
    name: 'game-as-index',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace(/\s*<(?:link rel="(?:canonical|icon)"|meta (?:property="og:|name="twitter:))[^>]*>/g, ''),
    closeBundle: () => renameSync(resolve(root, outDir, 'play.html'), resolve(root, outDir, 'index.html')),
  };
}

/** One theme id is internal and must not reach anything we publish. */
const INTERNAL_ID = /ghibli/gi;
const PUBLIC_WORD = 'pasarmalam';

/** Build output is named after folders, so the internal id would end up in URLs. */
const outputName = (name = '') => (name.search(INTERNAL_ID) >= 0 ? PUBLIC_WORD : '[name]');

/** Swaps the id for the public word in every file, and stops the build if a file name still has it. */
function hideInternalId(): Plugin {
  return {
    name: 'hide-internal-id',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      for (const [file, output] of Object.entries(bundle)) {
        if (file.search(INTERNAL_ID) >= 0) this.error(`Internal theme id in a public file name: ${file}`);
        if (output.type === 'chunk') output.code = output.code.replace(INTERNAL_ID, PUBLIC_WORD);
        else if (typeof output.source === 'string') output.source = output.source.replace(INTERNAL_ID, PUBLIC_WORD);
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const forApp = mode === 'android';
  const outDir = forApp ? 'dist-android' : 'dist';
  const page = (name: string) => resolve(root, `${name}.html`);
  const input: Record<string, string> = forApp
    ? { play: page('play') }
    : { landing: page('index'), en: page('en'), play: page('play') };

  return {
    appType: 'mpa',
    // public/ only holds landing page files, so the app bundle leaves it out.
    publicDir: forApp ? false : 'public',
    plugins: [pageWords(), cleanRoutes(), hideInternalId(), ...(forApp ? [gameAsIndex(outDir)] : [])],
    build: {
      outDir,
      rollupOptions: {
        input,
        output: {
          chunkFileNames: ({ name }) => `assets/${outputName(name)}-[hash].js`,
          assetFileNames: ({ names }) => `assets/${outputName(names[0])}-[hash][extname]`,
        },
      },
    },
    server: { port: 5173 },
    test: { include: ['tests/**/*.test.ts'] },
  };
});
