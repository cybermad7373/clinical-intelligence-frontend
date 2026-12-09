import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { loadEnv } from 'vite';

const projectRoot = process.cwd();
const distDir = path.resolve(projectRoot, 'dist');

const mode = process.env.MODE ?? process.env.NODE_ENV ?? 'production';
const fileEnv = loadEnv(mode, projectRoot, 'VITE_');
const rawApiBaseUrl = (process.env.VITE_API_BASE_URL ?? fileEnv.VITE_API_BASE_URL ?? '').trim();

function resolveApiOrigin(value) {
  if (!value) {
    console.warn(
      '[headers] VITE_API_BASE_URL is not set; CSP connect-src will be limited to self.'
    );
    return null;
  }

  try {
    return new URL(value).origin;
  } catch {
    console.warn(
      `[headers] VITE_API_BASE_URL "${value}" is not a valid URL; CSP connect-src will be limited to self.`
    );
    return null;
  }
}

const apiOrigin = resolveApiOrigin(rawApiBaseUrl);
const connectSrc = ["'self'", apiOrigin].filter(Boolean).join(' ');

const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "font-src 'self'",
  `connect-src ${connectSrc}`,
  "worker-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');

const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Content-Security-Policy: ${contentSecurityPolicy}

/assets/*
  Cache-Control: public, max-age=31536000, immutable
`;

await mkdir(distDir, { recursive: true });
await writeFile(path.join(distDir, '_headers'), headers, 'utf8');
console.log(`[headers] Wrote dist/_headers (connect-src: ${connectSrc})`);
