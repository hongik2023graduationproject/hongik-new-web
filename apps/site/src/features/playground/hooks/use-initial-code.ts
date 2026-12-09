import { useEffect } from "react";
import { readSharedCode } from "~/lib/share-link";
import { appendOutput } from "../store/execution";
import { useAppDispatch } from "../store/hooks";
import { loadPersistedState } from "../store/persisted-state";
import { setTheme } from "../store/preferences";
import { initTabs, setActiveCode } from "../store/tabs";

const BROKEN_LINK_NOTICE = "[알림] 공유 링크가 손상되어 코드를 불러오지 못했습니다. 링크 전체가 복사됐는지 확인해주세요.";
const SERVER_LINK_NOTICE = "[알림] 서버 공유 링크(?share=)는 더 이상 지원되지 않습니다. 코드를 받은 곳에 새 공유 링크를 요청해주세요.";

export function useInitialCode(): void {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const persisted = loadPersistedState();
    dispatch(initTabs({ tabs: persisted.tabs, activeTabId: persisted.activeTabId }));
    dispatch(setTheme(persisted.theme));

    const loadSharedCode = () => {
      const shared = readSharedCode(window.location.search, window.location.hash);
      if (shared.kind === "code") dispatch(setActiveCode(shared.code));
      if (shared.kind === "invalid") dispatch(appendOutput(BROKEN_LINK_NOTICE));
      if (shared.kind === "legacy-share") dispatch(appendOutput(SERVER_LINK_NOTICE));
    };
    loadSharedCode();

    const onHashChange = () => {
      if (readSharedCode("", window.location.hash).kind !== "none") loadSharedCode();
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [dispatch]);
}
