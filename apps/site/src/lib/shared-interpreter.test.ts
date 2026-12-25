import type { HongIkInterpreter, WasmExecutionResult } from "@hongik/wasm";
import { describe, expect, it, vi } from "vitest";
import { createExampleRunner } from "./shared-interpreter";

function fakeInterpreter(result: Partial<WasmExecutionResult> | Error): HongIkInterpreter & { calls: string[] } {
  const calls: string[] = [];
  return {
    calls,
    async execute(code, options) {
      calls.push(`execute:${code}:${options?.timeoutMs}`);
      if (result instanceof Error) throw result;
      return { stdout: "", stderr: "", exitCode: 0, executionTime: 1, value: null, warnings: [], ...result };
    },
    async reset() {
      calls.push("reset");
    },
    getTokens: vi.fn(),
    writeFile: vi.fn(),
    readFile: vi.fn(),
    fileExists: vi.fn(),
    deleteFile: vi.fn(),
    dispose: vi.fn(),
  };
}

describe("createExampleRunner", () => {
  it("loads the interpreter once and shares it between runs", async () => {
    const interpreter = fakeInterpreter({ stdout: "hi" });
    const load = vi.fn(async () => interpreter);
    const { run: runExample } = createExampleRunner(load);
    await runExample("a");
    await runExample("b");
    expect(load).toHaveBeenCalledTimes(1);
  });

  it("resets before every run and gives each run a 5 second limit", async () => {
    const interpreter = fakeInterpreter({ stdout: "hi" });
    await createExampleRunner(async () => interpreter).run("출력(1)");
    expect(interpreter.calls).toEqual(["reset", "execute:출력(1):5000"]);
  });

  it("runs overlapping examples one after another so each starts from a reset", async () => {
    const interpreter = fakeInterpreter({ stdout: "hi" });
    const { run: runExample } = createExampleRunner(async () => interpreter);
    await Promise.all([runExample("a"), runExample("b")]);
    expect(interpreter.calls).toEqual(["reset", "execute:a:5000", "reset", "execute:b:5000"]);
  });

  it("shows stdout of a successful run", async () => {
    const { run: runExample } = createExampleRunner(async () => fakeInterpreter({ stdout: "hi" }));
    expect(await runExample("x")).toEqual({ text: "hi", isError: false });
  });

  it("says there was no output when a successful run prints nothing", async () => {
    const { run: runExample } = createExampleRunner(async () => fakeInterpreter({ stdout: "" }));
    expect(await runExample("x")).toEqual({ text: "(실행 완료 - 출력 없음)", isError: false });
  });

  it("shows the error message of a failed run", async () => {
    const { run: runExample } = createExampleRunner(async () => fakeInterpreter({ exitCode: 1, stderr: "E" }));
    expect(await runExample("x")).toEqual({ text: "E", isError: true });
  });

  it("falls back to a generic message when a failed run has none", async () => {
    const { run: runExample } = createExampleRunner(async () => fakeInterpreter({ exitCode: 1, stderr: "" }));
    expect(await runExample("x")).toEqual({ text: "실행 오류", isError: true });
  });

  it("reports a thrown error as a failed run", async () => {
    const { run: runExample } = createExampleRunner(async () => fakeInterpreter(new Error("boom")));
    expect(await runExample("x")).toEqual({ text: "실행 실패: boom", isError: true });
  });

  it("drops an interpreter that threw and starts a fresh one on the next run", async () => {
    const broken = fakeInterpreter(new Error("Worker가 비정상 종료되었습니다."));
    const fresh = fakeInterpreter({ stdout: "ok" });
    const load = vi.fn().mockResolvedValueOnce(broken).mockResolvedValue(fresh);
    const { run: runExample } = createExampleRunner(load);
    await runExample("x");
    expect(await runExample("x")).toEqual({ text: "ok", isError: false });
    expect(broken.dispose).toHaveBeenCalled();
  });

  it("stops a run that outlives the time limit, discards its Worker and reports it", async () => {
    // Backstop for a run the interpreter never returns from; its own 5 s limit covers loops and calls.
    vi.useFakeTimers();
    try {
      const stuck = fakeInterpreter({ stdout: "never" });
      stuck.execute = () => new Promise(() => undefined);
      const fresh = fakeInterpreter({ stdout: "ok" });
      const { run: runExample } = createExampleRunner(vi.fn().mockResolvedValueOnce(stuck).mockResolvedValue(fresh));
      const result = runExample("피보(36)");
      await vi.advanceTimersByTimeAsync(6_000);
      expect(await result).toEqual({ text: "실행 시간이 5초를 넘어 중단했습니다.", isError: true });
      expect(stuck.dispose).toHaveBeenCalled();
      expect(await runExample("x")).toEqual({ text: "ok", isError: false });
    } finally {
      vi.useRealTimers();
    }
  });

  it("tries to load again after a failed load", async () => {
    const interpreter = fakeInterpreter({ stdout: "ok" });
    const load = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(interpreter);
    const { run: runExample } = createExampleRunner(load);
    expect(await runExample("x")).toEqual({ text: "실행 실패: offline", isError: true });
    expect(await runExample("x")).toEqual({ text: "ok", isError: false });
  });

  it("uses the prepared interpreter, and loads again when preparing failed", async () => {
    const load = vi.fn(async () => fakeInterpreter({ stdout: "hi" }));
    const ready = createExampleRunner(load);
    ready.prepare();
    ready.prepare();
    await ready.run("a");
    expect(load).toHaveBeenCalledTimes(1);

    const flaky = vi.fn().mockRejectedValueOnce(new Error("offline")).mockResolvedValue(fakeInterpreter({ stdout: "hi" }));
    const retried = createExampleRunner(flaky);
    retried.prepare();
    await new Promise((resolve) => setTimeout(resolve));
    expect(await retried.run("a")).toEqual({ text: "hi", isError: false });
  });
});
