/** Monaco를 받는 동안 같은 자리에 코드를 읽기 전용으로 보여 준다. 글꼴과 여백은 EDITOR_OPTIONS와 맞춘다. */
export function CodePreview({ code }: { code: string }) {
  return (
    <pre
      role="region"
      aria-label="불러오는 중인 코드"
      className="h-full w-full overflow-auto bg-card pt-4 font-mono text-[15px] leading-[26px] whitespace-pre-wrap pointer-coarse:text-[16px] pointer-coarse:leading-[27px]"
    >
      {code.split("\n").map((line, index) => (
        <div key={index} className="grid grid-cols-[3ch_1fr] gap-x-[26px]">
          <span aria-hidden="true" className="text-right text-code-comment select-none">
            {index + 1}
          </span>
          <span className="min-w-0 break-words">{line}</span>
        </div>
      ))}
    </pre>
  );
}
