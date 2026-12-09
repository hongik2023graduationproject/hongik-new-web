import type { UnknownAction } from "@reduxjs/toolkit";
import type { InterpreterSlot } from "./interpreter-slot";
import { parseErrorLine } from "./parse-error-line";
import { appendOutput, finishRun, setErrorLine } from "./store/execution";

interface RunCodeInput {
  code: string;
  slot: Pick<InterpreterSlot, "acquire" | "discard">;
  stopped: AbortSignal;
  runtimeAvailable: boolean;
  dispatch: (action: UnknownAction) => void;
}

export async function runCode({ code, slot, stopped, runtimeAvailable, dispatch }: RunCodeInput): Promise<void> {
  let executionTimeMs: number | null = null;
  try {
    if (!runtimeAvailable) {
      dispatch(appendOutput("[지원되지 않는 환경] WebAssembly를 지원하지 않는 브라우저입니다."));
      dispatch(appendOutput("[도움말] 최신 Chrome, Firefox, Safari, Edge 브라우저로 다시 시도해주세요."));
      return;
    }
    const interpreter = await slot.acquire();
    if (stopped.aborted) return;
    const result = await interpreter.execute(code);
    if (stopped.aborted) return;
    if (result.stdout) dispatch(appendOutput(result.stdout));
    if (result.stderr) {
      dispatch(appendOutput(`[에러] ${result.stderr}`));
      dispatch(setErrorLine(parseErrorLine(result.stderr)));
    }
    executionTimeMs = result.executionTime;
  } catch (error) {
    if (stopped.aborted) return;
    dispatch(appendOutput(`[시스템 에러] ${error instanceof Error ? error.message : String(error)}`));
    dispatch(appendOutput("[도움말] 페이지를 새로고침 후 다시 시도해주세요."));
    slot.discard();
  } finally {
    if (!stopped.aborted) dispatch(finishRun({ executionTimeMs }));
  }
}
