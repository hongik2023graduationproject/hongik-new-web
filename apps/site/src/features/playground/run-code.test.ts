import type { HongIkInterpreter, WasmExecutionResult } from "@hongik/wasm";
import type { UnknownAction } from "@reduxjs/toolkit";
import { describe, expect, it, vi } from "vitest";
import { runCode } from "./run-code";
import { appendOutput, finishRun, setErrorLine } from "./store/execution";

function interpreterReturning(result: Partial<WasmExecutionResult> | Error): HongIkInterpreter {
  return {
    execute: vi.fn(async () => {
      if (result instanceof Error) throw result;
      return { stdout: "", stderr: "", exitCode: 0, executionTime: 7, ...result };
    }),
    getTokens: vi.fn(),
    reset: vi.fn(),
    writeFile: vi.fn(),
    readFile: vi.fn(),
    fileExists: vi.fn(),
    deleteFile: vi.fn(),
    dispose: vi.fn(),
  };
}

function setup(interpreter: HongIkInterpreter, options: { runtimeAvailable?: boolean } = {}) {
  const actions: UnknownAction[] = [];
  const slot = { acquire: vi.fn(async () => interpreter), discard: vi.fn() };
  const stopped = new AbortController();
  const run = () =>
    runCode({
      code: "출력(1)",
      slot,
      stopped: stopped.signal,
      runtimeAvailable: options.runtimeAvailable ?? true,
      dispatch: (action) => actions.push(action),
    });
  return { actions, slot, stopped, run };
}

describe("runCode", () => {
  it("prints stdout and finishes with the execution time", async () => {
    const { actions, run } = setup(interpreterReturning({ stdout: "1" }));
    await run();
    expect(actions).toEqual([appendOutput("1"), finishRun({ executionTimeMs: 7 })]);
  });

  it("prints stderr with its marker and points at the error line", async () => {
    const { actions, run } = setup(interpreterReturning({ exitCode: 1, stderr: "[줄 2] 오류" }));
    await run();
    expect(actions).toEqual([appendOutput("[에러] [줄 2] 오류"), setErrorLine(2), finishRun({ executionTimeMs: 7 })]);
  });

  it("does not execute or finish a run that was stopped while the interpreter was loading", async () => {
    const interpreter = interpreterReturning({ stdout: "1" });
    const { actions, slot, stopped, run } = setup(interpreter);
    slot.acquire.mockImplementation(async () => {
      stopped.abort();
      return interpreter;
    });
    await run();
    expect(interpreter.execute).not.toHaveBeenCalled();
    expect(actions).toEqual([]);
  });

  it("drops output that arrives after a stop and leaves finishing to the stop", async () => {
    const interpreter = interpreterReturning({ stdout: "late" });
    const { actions, stopped, run } = setup(interpreter);
    vi.mocked(interpreter.execute).mockImplementation(async () => {
      stopped.abort();
      return { stdout: "late", stderr: "", exitCode: 0, executionTime: 7 };
    });
    await run();
    expect(actions).toEqual([]);
  });

  it("reports a system error and discards the interpreter when execution throws", async () => {
    const { actions, slot, run } = setup(interpreterReturning(new Error("boom")));
    await run();
    expect(slot.discard).toHaveBeenCalled();
    expect(actions).toEqual([
      appendOutput("[시스템 에러] boom"),
      appendOutput("[도움말] 페이지를 새로고침 후 다시 시도해주세요."),
      finishRun({ executionTimeMs: null }),
    ]);
  });

  it("explains that the browser cannot run WebAssembly", async () => {
    const { actions, slot, run } = setup(interpreterReturning({ stdout: "1" }), { runtimeAvailable: false });
    await run();
    expect(slot.acquire).not.toHaveBeenCalled();
    expect(actions).toEqual([
      appendOutput("[지원되지 않는 환경] WebAssembly를 지원하지 않는 브라우저입니다."),
      appendOutput("[도움말] 최신 Chrome, Firefox, Safari, Edge 브라우저로 다시 시도해주세요."),
      finishRun({ executionTimeMs: null }),
    ]);
  });
});
