import { isWasmRuntimeAvailable, loadInterpreter, type HongIkInterpreter } from "@hongik/wasm";
import { useCallback, useEffect, useRef } from "react";
import { parseErrorLine } from "../parse-error-line";
import { appendOutput, finishRun, setErrorLine, startRun } from "../store/execution";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectActiveCode } from "../store/selectors";

export function useCodeRunner(): { run: () => Promise<void>; stop: () => void; isRunning: boolean } {
  const dispatch = useAppDispatch();
  const code = useAppSelector(selectActiveCode);
  const isRunning = useAppSelector((state) => state.execution.isRunning);
  const interpreterRef = useRef<HongIkInterpreter | null>(null);
  const stoppedRef = useRef<AbortController | null>(null);
  const isRunningRef = useRef(isRunning);

  useEffect(() => {
    isRunningRef.current = isRunning;
  }, [isRunning]);

  useEffect(() => preloadInterpreter(interpreterRef), []);

  useEffect(() => () => interpreterRef.current?.dispose(), []);

  const stop = useCallback(() => {
    stoppedRef.current?.abort();
    stoppedRef.current = null;
    discardInterpreter(interpreterRef);
    dispatch(finishRun({ executionTimeMs: null }));
    dispatch(appendOutput("[실행이 중단되었습니다]"));
  }, [dispatch]);

  const run = useCallback(async () => {
    if (isRunningRef.current) return;
    dispatch(startRun());
    const stopped = new AbortController();
    stoppedRef.current = stopped;
    let executionTimeMs: number | null = null;

    try {
      if (!isWasmRuntimeAvailable()) {
        dispatch(appendOutput("[지원되지 않는 환경] WebAssembly를 지원하지 않는 브라우저입니다."));
        dispatch(appendOutput("[도움말] 최신 Chrome, Firefox, Safari, Edge 브라우저로 다시 시도해주세요."));
        return;
      }
      interpreterRef.current ??= await loadInterpreter();
      const result = await interpreterRef.current.execute(code);
      if (stopped.signal.aborted) return;
      if (result.stdout) dispatch(appendOutput(result.stdout));
      if (result.stderr) {
        dispatch(appendOutput(`[에러] ${result.stderr}`));
        dispatch(setErrorLine(parseErrorLine(result.stderr)));
      }
      executionTimeMs = result.executionTime;
    } catch (error) {
      if (stopped.signal.aborted) return;
      dispatch(appendOutput(`[시스템 에러] ${error instanceof Error ? error.message : String(error)}`));
      dispatch(appendOutput("[도움말] 페이지를 새로고침 후 다시 시도해주세요."));
      discardInterpreter(interpreterRef);
    } finally {
      stoppedRef.current = null;
      dispatch(finishRun({ executionTimeMs }));
    }
  }, [code, dispatch]);

  return { run, stop, isRunning };
}

function preloadInterpreter(interpreterRef: { current: HongIkInterpreter | null }): () => void {
  if (!isWasmRuntimeAvailable()) return () => undefined;
  let cancelled = false;
  loadInterpreter().then(
    (loaded) => {
      if (cancelled) loaded.dispose();
      else interpreterRef.current ??= loaded;
    },
    () => undefined,
  );
  return () => {
    cancelled = true;
  };
}

function discardInterpreter(interpreterRef: { current: HongIkInterpreter | null }): void {
  interpreterRef.current?.dispose();
  interpreterRef.current = null;
}
