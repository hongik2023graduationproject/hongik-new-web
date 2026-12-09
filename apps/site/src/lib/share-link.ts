import {
  compressToEncodedURIComponent,
  decompressFromEncodedURIComponent,
} from "lz-string";

export const SHARE_HASH_KEY = "code";

export const PLAYGROUND_PATH = "/playground/";

export const MAX_SHARE_URL_LENGTH = 8000;

const EMPTY_ENCODED = compressToEncodedURIComponent("");

export type SharedCodeResult =
  | { kind: "code"; code: string }
  | { kind: "legacy-share" }
  | { kind: "invalid" }
  | { kind: "none" };

export function playgroundUrl(origin: string): string {
  return `${origin}${PLAYGROUND_PATH}`;
}

export function buildShareUrl(code: string, base: string): string {
  return `${base}#${SHARE_HASH_KEY}=${encodeSharedCode(code)}`;
}

export function encodeSharedCode(code: string): string {
  return compressToEncodedURIComponent(code);
}

export function readSharedCode(search: string, hash: string): SharedCodeResult {
  const hashCode = readHashCode(hash);
  if (hashCode !== undefined && hashCode !== "") {
    const code = decodeSharedCode(hashCode);
    if (code === null) return { kind: "invalid" };
    return code === "" ? { kind: "none" } : { kind: "code", code };
  }

  const params = new URLSearchParams(search);
  const legacyCode = params.get("code");
  if (legacyCode) return { kind: "code", code: legacyCode };
  if (params.get("share")) return { kind: "legacy-share" };
  return { kind: "none" };
}

function readHashCode(hash: string): string | undefined {
  const body = hash.startsWith("#") ? hash.slice(1) : hash;
  for (const part of body.split("&")) {
    if (part.startsWith(`${SHARE_HASH_KEY}=`)) {
      const raw = part.slice(SHARE_HASH_KEY.length + 1);
      try {
        return decodeURIComponent(raw);
      } catch {
        return raw;
      }
    }
  }
  return undefined;
}

export function decodeSharedCode(encoded: string): string | null {
  if (encoded === "" || encoded === EMPTY_ENCODED) return "";
  try {
    const decoded = decompressFromEncodedURIComponent(encoded);
    return decoded ? decoded : null;
  } catch {
    return null;
  }
}
