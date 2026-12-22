import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface OutputLine {
  text: string;
  ts: number;
}

export interface ExecutionState {
  /** `입력`이 한 줄씩 읽을 글. 콘솔을 지워도 남는다 */
  input: string;
  outputLines: OutputLine[];
  outputCharCount: number;
  isRunning: boolean;
  executionTimeMs: number | null;
  errorLine: number | null;
}

const MAX_OUTPUT_LENGTH = 100_000;
const TRUNCATION_NOTICE = "[출력이 100,000자를 초과하여 잘렸습니다]";

const initialState: ExecutionState = {
  input: "",
  outputLines: [],
  outputCharCount: 0,
  isRunning: false,
  executionTimeMs: null,
  errorLine: null,
};

function clear(state: ExecutionState): void {
  state.outputLines = [];
  state.outputCharCount = 0;
  state.executionTimeMs = null;
  state.errorLine = null;
}

const executionSlice = createSlice({
  name: "execution",
  initialState,
  reducers: {
    startRun(state) {
      clear(state);
      state.isRunning = true;
    },
    finishRun(state, action: PayloadAction<{ executionTimeMs: number | null }>) {
      state.isRunning = false;
      state.executionTimeMs = action.payload.executionTimeMs;
    },
    appendOutput(state, action: PayloadAction<string>) {
      if (state.outputCharCount >= MAX_OUTPUT_LENGTH) return;
      const ts = Date.now();
      const lines = action.payload.split("\n");
      if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
      for (const text of lines) {
        if (state.outputCharCount >= MAX_OUTPUT_LENGTH) {
          state.outputLines.push({ text: TRUNCATION_NOTICE, ts });
          state.outputCharCount += TRUNCATION_NOTICE.length;
          return;
        }
        state.outputLines.push({ text, ts });
        state.outputCharCount += text.length + 1;
      }
    },
    clearOutput: clear,
    setInput(state, action: PayloadAction<string>) {
      state.input = action.payload;
    },
    setErrorLine(state, action: PayloadAction<number | null>) {
      state.errorLine = action.payload;
    },
  },
});

export const { startRun, finishRun, appendOutput, clearOutput, setErrorLine, setInput } = executionSlice.actions;

export default executionSlice.reducer;
