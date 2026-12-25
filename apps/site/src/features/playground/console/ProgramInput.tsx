import { setInput } from "../store/execution";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectReadsInput } from "../store/selectors";

/** 코드가 `입력`을 쓸 때만 보인다. 실행 도중에 물어볼 수 없어 답을 미리 받아 둔다. */
export function ProgramInput() {
  const dispatch = useAppDispatch();
  const readsInput = useAppSelector(selectReadsInput);
  const input = useAppSelector((state) => state.execution.input);
  if (!readsInput) return null;

  return (
    <div className="border-t px-4 py-3">
      <label htmlFor="program-input" className="text-sm font-medium">
        입력할 값
      </label>
      <p id="program-input-help" className="mt-0.5 text-xs text-muted-foreground">
        코드의 <code>입력()</code>이 위에서부터 한 줄씩 읽습니다. 적은 뒤 실행하세요.
      </p>
      <textarea
        id="program-input"
        aria-describedby="program-input-help"
        value={input}
        onChange={(event) => dispatch(setInput(event.target.value))}
        rows={3}
        spellCheck={false}
        className="mt-2 w-full resize-y rounded-md border bg-background px-3 py-2 font-mono text-sm outline-hidden pointer-coarse:text-base focus:ring-2 focus:ring-ring"
      />
    </div>
  );
}
