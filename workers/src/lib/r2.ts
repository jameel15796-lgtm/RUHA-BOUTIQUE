import type { WorkerEnv } from '../types';
import { isValidUuid } from './security';

export const ALLOWED_MEDIA_TYPES: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'application/pdf': 'pdf',
};

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024; // 15 MB

export function buildSafeR2Key(productId: string, contentType: string): string | null {
  const ext = ALLOWED_MEDIA_TYPES[contentType];
  if (!ext) return null;
  if (!isValidUuid(productId)) return null;
  return `products/${productId.trim().toLowerCase()}/${crypto.randomUUID()}.${ext}`;
}

export function getBucketForVisibility(env: WorkerEnv, visibility: 'public' | 'private'): R2Bucket {
  return visibility === 'private' ? env.MEDIA_PRIVATE : env.MEDIA_PUBLIC;
}

/**
 * Reads an upload body stream up to `maxBytes` strictly, preventing oversized uploads
 * even when Content-Length is missing or spoofed.
 */
export async function readBoundedUploadBytes(
  stream: ReadableStream<Uint8Array> | null,
  maxBytes = MAX_UPLOAD_BYTES,
): Promise<{ ok: true; bytes: Uint8Array } | { ok: false; status: number; error: string }> {
  if (!stream) {
    return { ok: false, status: 400, error: 'Missing upload body.' };
  }

  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel().catch(() => {});
      return { ok: false, status: 413, error: 'File exceeds the 15 MB maximum upload size.' };
    }
    chunks.push(value);
  }

  if (total === 0) {
    return { ok: false, status: 400, error: 'Uploaded file is empty.' };
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return { ok: true, bytes: merged };
}
