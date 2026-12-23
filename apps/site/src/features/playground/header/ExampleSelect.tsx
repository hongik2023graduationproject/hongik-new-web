import { categories, examples } from "../data/examples";
import { clearOutput } from "../store/execution";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import { selectActiveCode } from "../store/selectors";
import { setActiveCode } from "../store/tabs";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "../ui/select";

export function ExampleSelect() {
  const dispatch = useAppDispatch();
  const code = useAppSelector(selectActiveCode);
  // 고친 예제를 다시 고를 수 있도록, 코드가 예제 그대로일 때만 고른 것으로 보인다.
  const selectedId = examples.find((example) => example.code === code)?.id ?? "";

  const selectExample = (exampleId: string) => {
    const example = examples.find((candidate) => candidate.id === exampleId);
    if (!example) return;
    dispatch(setActiveCode(example.code));
    dispatch(clearOutput());
  };

  return (
    <Select value={selectedId} onValueChange={selectExample}>
      <SelectTrigger className="w-[140px] sm:w-[180px] h-9" data-onboarding="example-selector" aria-label="예제 선택">
        <SelectValue placeholder="예제 선택..." />
      </SelectTrigger>
      <SelectContent>
        {categories.map((category) => {
          const categoryExamples = examples.filter(
            (example) => example.category === category
          );
          if (categoryExamples.length === 0) return null;
          return (
            <SelectGroup key={category}>
              <SelectLabel>{category}</SelectLabel>
              {categoryExamples.map((example) => (
                <SelectItem key={example.id} value={example.id} title={example.name}>
                  {example.name}
                </SelectItem>
              ))}
            </SelectGroup>
          );
        })}
      </SelectContent>
    </Select>
  );
}
