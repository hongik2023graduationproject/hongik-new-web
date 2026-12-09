import { useCallback, useEffect, useRef, useState } from "react";
import { buildShareUrl, MAX_SHARE_URL_LENGTH, playgroundUrl } from "~/lib/share-link";

const TOAST_MS = 2000;
const LONG_LINK_TOAST_MS = 5000;
const COPY_FAILED_TOAST_MS = 4000;

export function useShareLink(code: string): { share: () => Promise<void>; toast: string | null } {
  const [toast, setToast] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  const showToast = useCallback((message: string, durationMs: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToast(message);
    timerRef.current = setTimeout(() => setToast(null), durationMs);
  }, []);

  const share = useCallback(async () => {
    const url = buildShareUrl(code, playgroundUrl(window.location.origin));
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      showToast("복사 실패 — 클립보드 권한을 확인해주세요.", COPY_FAILED_TOAST_MS);
      return;
    }
    if (url.length > MAX_SHARE_URL_LENGTH) showToast("복사됨! 링크가 길어 일부 환경에서 잘릴 수 있습니다.", LONG_LINK_TOAST_MS);
    else showToast("복사됨!", TOAST_MS);
  }, [code, showToast]);

  return { share, toast };
}
