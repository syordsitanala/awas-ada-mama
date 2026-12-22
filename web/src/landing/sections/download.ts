import './download.css';
import { describeApk } from '../copy/live';

/** Written by the deploy script next to the APK. */
interface Release {
  readonly version: string;
  readonly file: string;
  /** Bytes. */
  readonly size: number;
}

function isRelease(value: unknown): value is Release {
  if (typeof value !== 'object' || value === null) return false;
  const { version, file, size } = value as Partial<Record<keyof Release, unknown>>;
  return (
    typeof version === 'string' && typeof file === 'string' && /^[\w.-]+\.apk$/.test(file) && typeof size === 'number'
  );
}

async function fetchRelease(): Promise<Release | null> {
  try {
    const response = await fetch('/download/latest.json', { cache: 'no-cache' });
    const data: unknown = response.ok ? await response.json() : null;
    return isRelease(data) ? data : null;
  } catch {
    return null;
  }
}

/** Everything about the APK stays hidden until we know there is one to download. */
export async function mountDownload(): Promise<void> {
  const release = await fetchRelease();
  if (!release) return;
  const { version, file, size } = release;
  for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-apk]')) {
    link.href = `/download/${file}`;
    link.download = file;
  }
  const info = document.querySelector('#apk-info');
  if (info) info.textContent = describeApk(version, size);
  for (const element of document.querySelectorAll<HTMLElement>('[data-needs-apk]')) element.hidden = false;
}
