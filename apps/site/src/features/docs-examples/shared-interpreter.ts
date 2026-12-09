import { loadInterpreter, type HongIkInterpreter, type WasmExecutionResult } from "@hongik/wasm";

export type ExampleOutput = { text: string; isError: boolean };

const EXAMPLE_TIMEOUT_MS = 5000;

export function createExampleRunner(load: () => Promise<HongIkInterpreter>): (code: string) => Promise<ExampleOutput> {
  let interpreter: Promise<HongIkInterpreter> | null = null;
  let previousRun: Promise<unknown> = Promise.resolve();

  return function runExample(code: string): Promise<ExampleOutput> {
    const run = previousRun.then(() => runAlone(code));
    previousRun = run;
    return run;
  };

  async function runAlone(code: string): Promise<ExampleOutput> {
    const current = (interpreter ??= load());
    try {
      const loaded = await current;
      await loaded.reset();
      return outputOf(await loaded.execute(code, { timeoutMs: EXAMPLE_TIMEOUT_MS }));
    } catch (error) {
      interpreter = null;
      discard(current);
      return { text: `실행 실패: ${error instanceof Error ? error.message : String(error)}`, isError: true };
    }
  }
}

function outputOf(result: WasmExecutionResult): ExampleOutput {
  if (result.exitCode === 0) return { text: result.stdout || "(실행 완료 - 출력 없음)", isError: false };
  return { text: result.stderr || "실행 오류", isError: true };
}

function discard(interpreter: Promise<HongIkInterpreter>): void {
  interpreter.then(
    (loaded) => loaded.dispose(),
    () => undefined,
  );
}

export const runExample = createExampleRunner(() => loadInterpreter());
