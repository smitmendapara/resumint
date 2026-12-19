import { createHash } from "node:crypto";

/**
 * Content fingerprint of the uploaded bytes — our deterministic dedup key.
 *
 * We compute this ourselves (SHA-256) rather than relying on a storage
 * provider's ETag/MD5, so dedup is identical across R2, S3, or anything else.
 */
export function sha256Hex(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex");
}
