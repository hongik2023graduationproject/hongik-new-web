import { loadInterpreter, type HongIkInterpreter, type WasmExecutionResult } from "@hongik/wasm";

export type ExampleOutput = { text: string; isError: boolean };

const EXAMPLE_TIMEOUT_MS = 5000;
const WATCHDOG_GRACE_MS = 1000;
const TIME_LIMIT_EXCEEDED: ExampleOutput = { text: "실행 시간이 5초를 넘어 중단했습니다.", isError: true };

class TimeLimitExceeded extends Error {}

export interface ExampleRunner {
  /** 실행 전에 인터프리터를 미리 받는다. 실패하면 실행할 때 다시 받는다. */
  prepare: () => void;
  run: (code: string) => Promise<ExampleOutput>;
}

export function createExampleRunner(load: () => Promise<HongIkInterpreter>): ExampleRunner {
  let interpreter: Promise<HongIkInterpreter> | null = null;
  let previousRun: Promise<unknown> = Promise.resolve();

  return {
    prepare() {
      if (interpreter) return;
      const preparing = load();
      interpreter = preparing;
      preparing.catch(() => {
        if (interpreter === preparing) interpreter = null;
      });
    },
    run(code) {
      const run = previousRun.then(() => runAlone(code));
      previousRun = run;
      return run;
    },
  };

  async function runAlone(code: string): Promise<ExampleOutput> {
    const current = (interpreter ??= load());
    try {
      const loaded = await current;
      await loaded.reset();
      return outputOf(await withinTimeLimit(loaded.execute(code, { timeoutMs: EXAMPLE_TIMEOUT_MS })));
    } catch (error) {
      interpreter = null;
      discard(current);
      if (error instanceof TimeLimitExceeded) return TIME_LIMIT_EXCEEDED;
      return { text: `실행 실패: ${error instanceof Error ? error.message : String(error)}`, isError: true };
    }
  }
}

function withinTimeLimit<T>(execution: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const watchdog = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new TimeLimitExceeded()), EXAMPLE_TIMEOUT_MS + WATCHDOG_GRACE_MS);
  });
  return Promise.race([execution, watchdog]).finally(() => clearTimeout(timer));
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

const examples = createExampleRunner(() => loadInterpreter());

export const runExample = examples.run;
export const prepareExamples = examples.prepare;
