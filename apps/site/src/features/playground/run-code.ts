import type { UnknownAction } from "@reduxjs/toolkit";
import type { InterpreterSlot } from "./interpreter-slot";
import { lastValue } from "./last-value";
import { parseErrorLine } from "./parse-error-line";
import { appendMessage, appendOutput, appendValue, finishRun, setErrorLine } from "./store/execution";
import type { SourceFile } from "./tab-files";

interface RunCodeInput {
  code: string;
  /** 코드가 `가져오기`로 부를 수 있는 다른 탭 */
  files: SourceFile[];
  /** `입력`이 한 줄씩 읽을 글 */
  input: string;
  /** 코드가 `입력`을 부르는지 */
  readsInput: boolean;
  slot: Pick<InterpreterSlot, "acquire" | "discard">;
  stopped: AbortSignal;
  runtimeAvailable: boolean;
  dispatch: (action: UnknownAction) => void;
}

export async function runCode({ code, files, input, readsInput, slot, stopped, runtimeAvailable, dispatch }: RunCodeInput): Promise<void> {
  let executionTimeMs: number | null = null;
  try {
    if (!runtimeAvailable) {
      dispatch(appendMessage("[지원되지 않는 환경] WebAssembly를 지원하지 않는 브라우저입니다."));
      dispatch(appendMessage("[도움말] 최신 Chrome, Firefox, Safari, Edge 브라우저로 다시 시도해주세요."));
      return;
    }
    const interpreter = await slot.acquire();
    if (stopped.aborted) return;
    await interpreter.reset();
    for (const file of files) await interpreter.writeFile(file.path, file.content);
    if (stopped.aborted) return;
    const result = await interpreter.execute(code, { input });
    if (stopped.aborted) return;
    const errorLine = result.stderr ? parseErrorLine(result.stderr) : null;
    for (const warning of result.warnings) {
      // 같은 줄에서 실제로 난 오류가 더 자세하므로 경고는 되풀이하지 않는다.
      if (warning.line !== errorLine) dispatch(appendMessage(`[경고] [줄 ${warning.line}] ${warning.message}`));
    }
    if (result.stdout) dispatch(appendOutput(result.stdout));
    const value = lastValue(code, result.value);
    if (value !== null) dispatch(appendValue(value));
    if (result.stderr) {
      dispatch(appendMessage(`[에러] ${result.stderr}`));
      dispatch(setErrorLine(errorLine));
    }
    if (readsInput && input === "") {
      dispatch(appendMessage("[도움말] 입력할 값이 비어 있습니다. 아래 칸에 한 줄씩 적고 다시 실행하세요."));
    }
    executionTimeMs = result.executionTime;
  } catch (error) {
    if (stopped.aborted) return;
    dispatch(appendMessage(`[시스템 에러] ${error instanceof Error ? error.message : String(error)}`));
    dispatch(appendMessage("[도움말] 페이지를 새로고침 후 다시 시도해주세요."));
    slot.discard();
  } finally {
    if (!stopped.aborted) dispatch(finishRun({ executionTimeMs }));
  }
}
