import { isWasmRuntimeAvailable, loadInterpreter } from "@hongik/wasm";
import { useCallback, useEffect, useRef, useState } from "react";
import { createInterpreterSlot } from "../interpreter-slot";
import { runCode } from "../run-code";
import { appendMessage, finishRun, startRun } from "../store/execution";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectActiveCode, selectReadsInput } from "../store/selectors";
import { filesOfOtherTabs } from "../tab-files";

export function useCodeRunner(): { run: () => Promise<void>; stop: () => void; isRunning: boolean } {
  const dispatch = useAppDispatch();
  const code = useAppSelector(selectActiveCode);
  const tabs = useAppSelector((state) => state.tabs.tabs);
  const activeTabId = useAppSelector((state) => state.tabs.activeTabId);
  const input = useAppSelector((state) => state.execution.input);
  const readsInput = useAppSelector(selectReadsInput);
  const isRunning = useAppSelector((state) => state.execution.isRunning);
  const [slot] = useState(() => createInterpreterSlot(() => loadInterpreter()));
  const stoppedRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isWasmRuntimeAvailable()) slot.preload();
    return () => slot.discard();
  }, [slot]);

  const stop = useCallback(() => {
    stoppedRef.current?.abort();
    stoppedRef.current = null;
    slot.discard();
    dispatch(finishRun({ executionTimeMs: null }));
    dispatch(appendMessage("[실행이 중단되었습니다]"));
  }, [dispatch, slot]);

  const run = useCallback(async () => {
    if (stoppedRef.current) return;
    const stopped = new AbortController();
    stoppedRef.current = stopped;
    dispatch(startRun({ tabId: activeTabId }));
    const files = filesOfOtherTabs(tabs, activeTabId);
    await runCode({
      code,
      files,
      input,
      readsInput,
      slot,
      stopped: stopped.signal,
      runtimeAvailable: isWasmRuntimeAvailable(),
      dispatch,
    });
    if (stoppedRef.current === stopped) stoppedRef.current = null;
  }, [activeTabId, code, dispatch, input, readsInput, slot, tabs]);

  return { run, stop, isRunning };
}
