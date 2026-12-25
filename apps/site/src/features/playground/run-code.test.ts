import type { HongIkInterpreter, WasmExecutionResult } from "@hongik/wasm";
import type { UnknownAction } from "@reduxjs/toolkit";
import { describe, expect, it, vi } from "vitest";
import { runCode } from "./run-code";
import { appendMessage, appendOutput, appendValue, finishRun, setErrorLine } from "./store/execution";

function interpreterReturning(result: Partial<WasmExecutionResult> | Error): HongIkInterpreter {
  return {
    execute: vi.fn(async () => {
      if (result instanceof Error) throw result;
      return { stdout: "", stderr: "", value: null, exitCode: 0, executionTime: 7, warnings: [], ...result };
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

function setup(interpreter: HongIkInterpreter, options: { runtimeAvailable?: boolean; code?: string; input?: string; readsInput?: boolean } = {}) {
  const actions: UnknownAction[] = [];
  const slot = { acquire: vi.fn(async () => interpreter), discard: vi.fn() };
  const stopped = new AbortController();
  const run = () =>
    runCode({
      code: options.code ?? "출력(1)",
      files: [{ path: "수학.hik", content: "정수 x = 1" }],
      input: options.input ?? "세종",
      readsInput: options.readsInput ?? false,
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

  it("shows the value of the last expression after the output", async () => {
    const { actions, run } = setup(interpreterReturning({ stdout: "1", value: "3" }), { code: "출력(1)\n1 + 2" });
    await run();
    expect(actions).toEqual([appendOutput("1"), appendValue("3"), finishRun({ executionTimeMs: 7 })]);
  });

  it("prints stderr with its marker and points at the error line", async () => {
    const { actions, run } = setup(interpreterReturning({ exitCode: 1, stderr: "[줄 2] 오류" }));
    await run();
    expect(actions).toEqual([appendMessage("[에러] [줄 2] 오류"), setErrorLine(2), finishRun({ executionTimeMs: 7 })]);
  });

  it("clears the previous files and writes the other tabs before running", async () => {
    const interpreter = interpreterReturning({ stdout: "1" });
    const { run } = setup(interpreter);
    await run();
    expect(interpreter.writeFile).toHaveBeenCalledExactlyOnceWith("수학.hik", "정수 x = 1");
    const order = [interpreter.reset, interpreter.writeFile, interpreter.execute].map(
      (call) => vi.mocked(call).mock.invocationCallOrder[0],
    );
    expect(order).toEqual([...order].sort());
  });

  it("passes the prepared input to the program", async () => {
    const interpreter = interpreterReturning({ stdout: "1" });
    await setup(interpreter).run();
    expect(interpreter.execute).toHaveBeenCalledWith("출력(1)", { input: "세종" });
  });

  it("ends with a hint when the program reads input and none was prepared", async () => {
    const hint = appendMessage("[도움말] 입력할 값이 비어 있습니다. 아래 칸에 한 줄씩 적고 다시 실행하세요.");
    const failing = { exitCode: 1, stdout: "나이? ", stderr: "[줄 1] 오류" };
    const { actions, run } = setup(interpreterReturning(failing), { input: "", readsInput: true });
    await run();
    expect(actions.slice(-2)).toEqual([hint, finishRun({ executionTimeMs: 7 })]);

    for (const options of [{ input: "", readsInput: false }, { input: "세종", readsInput: true }]) {
      const other = setup(interpreterReturning({ stdout: "1" }), options);
      await other.run();
      expect(other.actions).not.toContainEqual(hint);
    }
  });

  it("prints type warnings first, except on the line that failed", async () => {
    const warnings = [
      { line: 1, code: "TC001", message: "첫째" },
      { line: 2, code: "TC002", message: "둘째" },
    ];
    const { actions, run } = setup(interpreterReturning({ exitCode: 1, stdout: "1", stderr: "[줄 2] 오류", warnings }));
    await run();
    expect(actions.slice(0, 3)).toEqual([
      appendMessage("[경고] [줄 1] 첫째"),
      appendOutput("1"),
      appendMessage("[에러] [줄 2] 오류"),
    ]);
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
      return { stdout: "late", stderr: "", value: null, exitCode: 0, executionTime: 7, warnings: [] };
    });
    await run();
    expect(actions).toEqual([]);
  });

  it("reports a system error and discards the interpreter when execution throws", async () => {
    const { actions, slot, run } = setup(interpreterReturning(new Error("boom")));
    await run();
    expect(slot.discard).toHaveBeenCalled();
    expect(actions).toEqual([
      appendMessage("[시스템 에러] boom"),
      appendMessage("[도움말] 페이지를 새로고침 후 다시 시도해주세요."),
      finishRun({ executionTimeMs: null }),
    ]);
  });

  it("explains that the browser cannot run WebAssembly", async () => {
    const { actions, slot, run } = setup(interpreterReturning({ stdout: "1" }), { runtimeAvailable: false });
    await run();
    expect(slot.acquire).not.toHaveBeenCalled();
    expect(actions).toEqual([
      appendMessage("[지원되지 않는 환경] WebAssembly를 지원하지 않는 브라우저입니다."),
      appendMessage("[도움말] 최신 Chrome, Firefox, Safari, Edge 브라우저로 다시 시도해주세요."),
      finishRun({ executionTimeMs: null }),
    ]);
  });
});
