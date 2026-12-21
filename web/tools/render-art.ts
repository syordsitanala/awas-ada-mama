/**
 * Repaints the icons of the site and the app, the share image and the landing page screenshots: `npm run art`.
 * Run it after changing the name in brand.json or the chibi art. Needs Chrome; set CHROME_PATH if it is not found.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { createServer } from 'vite';

const root = resolve(import.meta.dirname, '..');
const chrome = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((path) => path && existsSync(path));
if (!chrome) throw new Error('Chrome not found. Set CHROME_PATH.');

let finish = () => {};
const finished = new Promise<void>((done) => (finish = done));

const server = await createServer({
  root,
  server: { port: 5190, hmr: false },
  plugins: [
    {
      name: 'art',
      configureServer({ middlewares }) {
        middlewares.use('/__art', (req, res) => {
          const { pathname, searchParams } = new URL(req.url ?? '/', 'http://localhost');
          if (pathname === '/') {
            res.setHeader('content-type', 'text/html');
            res.end('<!doctype html><script type="module" src="/tools/art.ts"></script>');
            return;
          }
          const chunks: Buffer[] = [];
          req.on('data', (chunk: Buffer) => chunks.push(chunk));
          req.on('end', () => {
            res.end();
            if (pathname === '/done') {
              finish();
              return;
            }
            const file = resolve(root, searchParams.get('file') ?? '');
            if (relative(root, file).startsWith('..')) return;
            mkdirSync(dirname(file), { recursive: true });
            writeFileSync(file, Buffer.concat(chunks));
            console.log(`${relative(root, file)}  ${Math.ceil(Buffer.concat(chunks).length / 1024)} KB`);
          });
        });
      },
    },
  ],
});
await server.listen();

const profile = mkdtempSync(join(tmpdir(), 'art-'));
const url = `http://localhost:${server.config.server.port}/__art/`;
const browser = spawn(chrome, ['--headless=new', '--no-first-run', `--user-data-dir=${profile}`, url]);
const timeout = setTimeout(() => {
  console.error('The art page did not finish within a minute.');
  process.exitCode = 1;
  finish();
}, 60_000);

await finished;
clearTimeout(timeout);
const closed = new Promise((done) => browser.once('exit', done));
browser.kill();
await closed;
await server.close();
rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
