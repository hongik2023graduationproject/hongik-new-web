import { describe, expect, it } from "vitest";
import execution, { appendMessage, appendOutput, clearOutput, finishRun, setErrorLine, startRun } from "./execution";

const initial = execution(undefined, { type: "init" });

describe("execution slice", () => {
  it("starts a run by clearing the previous output", () => {
    const withOutput = execution(execution(initial, appendOutput("old")), setErrorLine(3));
    const started = execution(withOutput, startRun({ tabId: "가" }));
    expect(started.isRunning).toBe(true);
    expect(started.outputLines).toEqual([]);
    expect(started.errorLine).toBeNull();
    expect(started.executionTimeMs).toBeNull();
  });

  it("finishes a run with its execution time", () => {
    const finished = execution(execution(initial, startRun({ tabId: "가" })), finishRun({ executionTimeMs: 12 }));
    expect(finished.isRunning).toBe(false);
    expect(finished.executionTimeMs).toBe(12);
  });

  it("splits appended text into lines and drops one trailing empty line", () => {
    const state = execution(initial, appendOutput("a\n\nb\n"));
    expect(state.outputLines.map((line) => line.text)).toEqual(["a", "", "b"]);
  });

  it("replaces the line that starts past 100,000 characters with the truncation notice and ignores later output", () => {
    const long = "x".repeat(60_000);
    let state = execution(initial, appendOutput(`${long}\n${long}\nlast`));
    state = execution(state, appendOutput("after"));
    expect(state.outputLines.map((line) => line.text)).toEqual([long, long, "[출력이 100,000자를 초과하여 잘렸습니다]"]);
  });

  it("clears output, time and error line", () => {
    let state = execution(initial, appendOutput("a"));
    state = execution(state, finishRun({ executionTimeMs: 5 }));
    state = execution(state, setErrorLine(2));
    state = execution(state, clearOutput());
    expect(state.outputLines).toEqual([]);
    expect(state.outputCharCount).toBe(0);
    expect(state.executionTimeMs).toBeNull();
    expect(state.errorLine).toBeNull();
  });

  it("shows an error message even after the output was cut", () => {
    const cut = execution(execution(undefined, appendOutput("가".repeat(100_001))), appendOutput("더"));
    const state = execution(cut, appendMessage("[에러] 0으로 나눌 수 없습니다.\n"));
    expect(state.outputLines.at(-1)!.text).toBe("[에러] 0으로 나눌 수 없습니다.");
  });
});
