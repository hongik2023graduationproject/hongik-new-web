# hongik-new-web 구조 정리 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 죽은 공유 패키지를 없애고, 사이트를 기능별 폴더로 나누고, 같은 사실이 한 곳에서 나오게 한다.

**Architecture:** 워크스페이스는 `apps/site`·`packages/wasm`·`packages/eslint-config` 셋. 사이트 안은 `src/features/playground`(React 섬)·`src/features/docs-examples`(Vue)와 둘이 같이 쓰는 `src/lib/`. 기능끼리 import는 ESLint가 막는다.

**Tech Stack:** pnpm 9.15.9, Turborepo 2, Astro 7 + Starlight, React 18 + Redux Toolkit, Vue 3, Vitest 5, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-09-structure-cleanup-design.md`

## Global Constraints

- pnpm은 `npx -y pnpm@9.15.9`로 부른다(전역 pnpm 없음). 아래 `pnpm`은 이 뜻이다.
- 검증 묶음(각 PR 끝): `pnpm turbo run typecheck lint test`, `pnpm turbo run build --force`, `pnpm --filter @hongik/site e2e`. e2e 전에 `WASM_DEST=apps/site/public ./scripts/sync-wasm.sh`가 한 번 돌아 있어야 하고, build는 `--force`로 캐시를 건너뛴다(캐시된 dist에 WASM이 빠진 적이 있다).
- 파일 이동은 `git mv`.
- 화면 문구·단축키·`#code=` 형식은 그대로. 의도한 동작 변화는 셋뿐(Task 10, 11, 13)이고 각각 커밋을 따로 둔다.
- 손대는 운영 코드 파일의 주석은 지운다. 지우면 깨지는데 코드로 안 보이는 이유는 테스트(설명 주석 허용)로 옮긴다.
- 커밋 제목 `종류: 무엇을 ~한다` 한 줄, 한국어 평서형, 본문 없음. `git commit -- <파일...>`로 파일을 하나씩 주고(삭제·이동 포함) 커밋 뒤 `git show --stat HEAD`.
- PR 본문 첫 문장 과거형("정리했습니다"), 여럿이면 "주요 변경 사항" 목록. 생성 도구 문구 없음.
- PR마다 브랜치를 main에서 딴다: `refactor/remove-dead-packages`, `refactor/feature-folders`, `refactor/docs-examples-runtime`, `refactor/playground-roles`, `refactor/keyword-table`. 설계·계획 문서는 PR 1 첫 커밋.

## Review Focus

- 옛 링크 `/?code=`·`/#code=`·`/playground/?code=`·`?share=`가 이동 뒤에도 같은 동작 → Task 5 끝에서 `legacy-redirect`·`share` 테스트가 새 자리에서 통과하는지 본다.
- 문서 페이지에 예제가 여러 개일 때 인스턴스 하나를 나눠 쓰고 실행마다 상태가 비워짐(앞 예제의 변수가 남지 않음) → Task 10의 e2e에 "앞 예제에서 만든 변수를 뒤 예제가 못 본다"를 넣는다.
- 무한 루프 예제가 5초 뒤 오류로 끝나고 페이지는 계속 반응 → Task 10의 e2e.
- 저장된 탭이 있는 사용자가 새 버전을 열어도 탭·활성 탭·테마가 그대로 → Task 12의 slice 테스트에 `loadPersistedState` 왕복을 넣는다.
- 활성 탭이 아닌 탭을 지운 뒤 편집기 코드가 바뀌지 않음 → Task 12의 selector 테스트.

---

## PR 1. 죽은 패키지와 설정 (`refactor/remove-dead-packages`)

### Task 1: 설계·계획 문서 커밋과 `packages/ui` 삭제

**Files:**
- Add: `docs/superpowers/specs/2026-12-09-structure-cleanup-design.md`, `docs/superpowers/plans/2026-12-09-structure-cleanup.md`
- Delete: `packages/ui/**`
- Modify: `tsconfig.json`(paths의 `@hongik/ui`, `@hongik/ui/*`), `pnpm-lock.yaml`(`pnpm install`로 갱신)

- [ ] **Step 1:** 문서 둘을 커밋한다. `docs: 구조 정리 설계와 계획 문서를 더한다`
- [ ] **Step 2:** `git grep -n "@hongik/ui"`가 `packages/ui`, `tsconfig.json`, 문서(`ARCHITECTURE.md`, PR 템플릿)만 내는지 확인한다.
- [ ] **Step 3:** `git rm -r packages/ui`, tsconfig paths 두 줄 삭제, `pnpm install`.
- [ ] **Step 4:** `pnpm turbo run typecheck lint test` 통과.
- [ ] **Step 5:** 커밋 `chore: import하는 곳이 없는 packages/ui를 지운다`

### Task 2: `packages/core` 해체

**Files:**
- Move: `packages/core/src/utils/code-formatter.ts` → `apps/site/src/components/playground/format-code.ts`, 테스트는 `format-code.test.ts`(Task 5가 기능 폴더로 다시 옮긴다)
- Modify: `packages/wasm/src/index.ts`(`WasmExecutionResult`를 이 파일에 정의하고 export), `packages/wasm/package.json`(core 의존 삭제), `packages/wasm/tsconfig.json`(core 참조 삭제), `apps/site/src/components/playground/Header.tsx`(인라인 사본 삭제, `./format-code`에서 `formatCode` import)
- Delete: `packages/core/**`, `tsconfig.json` paths의 core 두 줄

**Interfaces:**
- Produces: `formatCode(code: string): string` (`format-code.ts`), `WasmExecutionResult { stdout: string; stderr: string; exitCode: number; executionTime: number }` (`@hongik/wasm`)

- [ ] **Step 1:** `git mv`로 formatter와 테스트를 옮기고, 테스트에서 `validateSyntax` 관련 케이스를 지운다(함수를 지우므로). `formatCode` 케이스는 그대로.
- [ ] **Step 2:** `format-code.ts`에는 `DEDENT_KEYWORDS`와 `formatCode`만 남기고 주석을 지운다.
- [ ] **Step 3:** Header의 인라인 사본(20–35행)과 그 주석을 지우고 import로 바꾼다.
- [ ] **Step 4:** wasm에 `WasmExecutionResult`를 옮기고 core import·re-export를 바꾼다.
- [ ] **Step 5:** `git rm -r packages/core`, paths 정리, `pnpm install`.
- [ ] **Step 6:** `pnpm turbo run typecheck lint test`와 `pnpm turbo run build --force` 통과. 빌드 결과에서 formatter가 플레이그라운드 청크에만 들어갔는지(`grep -l "아니면" apps/site/dist/_astro/*.js`) 본다.
- [ ] **Step 7:** 커밋 `refactor: packages/core를 풀어 쓰는 곳으로 옮기고 나머지를 지운다`

### Task 3: 실행 모드 `"api"` 삭제

**Files:**
- Modify: `apps/site/src/components/playground/store/playgroundSlice.ts`(`ExecutionMode`, `executionMode` 칸, `setExecutionMode`), `Header.tsx`(배지)

- [ ] **Step 1:** 배지가 항상 `wasm`만 보이는지 확인한다. 실행 모드 칸·액션·타입을 지우고 배지는 지운다(실행 시간 표시는 남긴다). 배지가 전달하던 정보("WASM으로 돌았다")는 실행 경로가 하나뿐이라 없다.
- [ ] **Step 2:** typecheck·test 통과.
- [ ] **Step 3:** 커밋 `refactor: 백엔드 실행이 없어진 뒤 남은 실행 모드와 배지를 지운다`

### Task 4: 설정 정리와 문서 갱신

**Files:**
- Modify: `package.json`(`workspaces` 삭제), `packages/wasm/tsconfig.json`(테스트 파일을 빌드에서 제외: `"exclude": ["src/**/*.test.ts"]`), `packages/wasm/vitest.config.ts`(`include: ["src/**/*.test.ts"]`), `.github/workflows/ci.yml`(린트 다음에 `pnpm typecheck` 단계, 이름 `타입 검사`), `packages/eslint-config/react.js`(설명 주석의 "packages/ui" 삭제), `ARCHITECTURE.md`, `CONTRIBUTING.md`, `.github/PULL_REQUEST_TEMPLATE.md`(core·ui 줄 삭제)

- [ ] **Step 1:** `pnpm --filter @hongik/wasm test`가 `src/` 테스트만 돌리는지(4 files → 2 files) 확인한다.
- [ ] **Step 2:** 검증 묶음 전체 통과.
- [ ] **Step 3:** 커밋을 나눈다: `chore: pnpm이 읽지 않는 루트 workspaces를 지운다` / `fix: wasm 테스트가 빌드된 dist 사본에서 한 번 더 돌지 않게 한다` / `ci: 타입 검사 단계를 더한다` / `docs: 지운 패키지를 문서와 PR 템플릿에서 뺀다`
- [ ] **Step 4:** push, PR 생성, CI 통과 확인, 머지(사용자가 머지까지 맡겼다).

## PR 2. 기능별 폴더와 경계 (`refactor/feature-folders`)

### Task 5: 기능별 폴더로 이동

**Files:**
- Move: `apps/site/src/components/playground/` → `apps/site/src/features/playground/`; `components/docs/InlinePlayground.vue`·`RunCode.vue` → `features/docs-examples/`; `features/playground/lib/share.ts`·`share.test.ts` → `src/lib/share-link.ts`·`share-link.test.ts`; `features/playground/lib/utils.ts`(`cn`)는 `features/playground/ui/cn.ts`로(shadcn 컴포넌트만 쓴다)
- Modify: `apps/site/tsconfig.json`(`paths`: `"~/*": ["src/*"]`), import 경로 전부, `src/pages/playground.astro`·`index.astro`의 import, 문서 `.mdx`의 `../../../../components/docs/...` → `~/features/docs-examples/...`, `apps/site/vitest.config.ts`(include 경로), `ARCHITECTURE.md`(페이지 표 경로)
- Keep: `components/docs/Footer.astro`, `components/docs/hik.tmLanguage.json`

- [ ] **Step 1:** 이동 전 `git grep -n "components/playground\|components/docs\|lib/share\|lib/utils"`로 참조 목록을 뜬다.
- [ ] **Step 2:** `git mv` 후 경로를 고친다. 공유 링크 테스트는 이름만 바뀌고 내용 그대로다.
- [ ] **Step 3:** 검증 묶음 전체 통과(이 Task는 동작 변화가 없어야 한다).
- [ ] **Step 4:** 커밋 `refactor: 사이트 코드를 기능별 폴더로 옮기고 두 기능이 쓰는 공유 링크를 lib로 올린다`

### Task 6: 사이트 ESLint

**Files:**
- Create: `apps/site/eslint.config.mjs`(`@hongik/eslint-config/react`를 TS·TSX에 적용, Vue·Astro 파일은 이번 범위 밖으로 ignores에 둔다)
- Modify: `apps/site/package.json`(`"lint": "eslint . --max-warnings 0"`, devDependencies `@hongik/eslint-config: workspace:*`, `eslint`)

- [ ] **Step 1:** `pnpm --filter @hongik/site lint`를 돌려 위반 목록을 뜬다.
- [ ] **Step 2:** 위반을 고친다. 고치면 동작이 바뀌는 규칙은 설정에서 그 규칙만 끄고 이유를 PR 본문에 적는다. 이미 있는 `eslint-disable jsx-a11y/...` 주석은 플러그인이 없어 무의미하면 지운다.
- [ ] **Step 3:** `pnpm turbo run lint`가 site를 포함해 통과.
- [ ] **Step 4:** 커밋 `chore: 사이트 코드에도 ESLint를 돌린다`(위반 수정이 크면 `refactor: ESLint 위반을 고친다`로 나눈다)

### Task 7: 기능 경계 규칙

**Files:**
- Modify: `apps/site/eslint.config.mjs`(`no-restricted-imports` 패턴으로 `features/playground/**`는 `~/features/docs-examples/**`·상대경로 `../docs-examples/**`를, 반대도 같이 막는다. 새 플러그인을 들이지 않는다)

- [ ] **Step 1:** `features/docs-examples/`에 `import "~/features/playground/format-code"` 한 줄을 임시로 넣고 lint가 실패하는지 본다. 지운다.
- [ ] **Step 2:** lint 통과.
- [ ] **Step 3:** 커밋 `chore: 기능 폴더끼리 서로 import하지 못하게 막는다`, push·PR·CI·머지.

## PR 3. 문서 예제 실행 (`refactor/docs-examples-runtime`)

### Task 8: 문서 예제 e2e 기준선

**Files:**
- Create: `apps/site/e2e/docs-examples.spec.ts`

- [ ] **Step 1:** `/docs/tutorials/advanced-exceptions/`에서 첫 InlinePlayground의 "실행"을 눌러 출력 상자에 기대 출력이 보이는 테스트, RunCode가 있는 `/docs/getting-started/first-program/`의 "실행해보기" 링크를 따라가면 플레이그라운드 편집기에 `출력("안녕하세요, hong-ik!")`가 들어가는 테스트를 쓴다.
- [ ] **Step 2:** 지금 코드에서 통과하는지 확인한다(기준선).
- [ ] **Step 3:** 커밋 `test: 문서 예제 실행과 실행해보기 링크의 e2e를 더한다`

### Task 9: `extractCode` 한 곳으로

**Files:**
- Create: `apps/site/src/features/docs-examples/extract-code.ts`, `extract-code.test.ts`
- Modify: `InlinePlayground.vue`, `RunCode.vue`(각자의 사본 삭제, import)
- Modify: `apps/site/vitest.config.ts`(jsdom이 필요하면 이 테스트 파일에 `// @vitest-environment jsdom`)

**Interfaces:**
- Produces: `extractCode(root: HTMLElement): string | null`

- [ ] **Step 1:** 테스트: `data-code="a\u007fb"` 버튼 → `"a\nb"`; `.ec-line` div 두 개("x","y") → `"x\ny"`; 일반 `<pre><code>z</code></pre>` → `"z"`; 코드 없음 → `null`. 실패 확인.
- [ ] **Step 2:** 구현(지금 Vue 안의 함수 그대로), 통과 확인, 두 Vue 파일에서 사본 삭제.
- [ ] **Step 3:** 커밋 `refactor: 두 문서 예제 컴포넌트에 있던 코드 추출을 한 모듈로 모은다`

### Task 10: InlinePlayground가 `@hongik/wasm`을 쓴다 (의도한 동작 변화)

**Files:**
- Create: `apps/site/src/features/docs-examples/shared-interpreter.ts`, `shared-interpreter.test.ts`
- Modify: `InlinePlayground.vue`(자체 로더·Emscripten 타입·결과 JSON 타입 삭제), `apps/site/package.json`은 이미 `@hongik/wasm` 의존
- Modify: `apps/site/e2e/docs-examples.spec.ts`

**Interfaces:**
- Consumes: `loadInterpreter(): Promise<HongIkInterpreter>`, `WasmExecutionResult` (`@hongik/wasm`)
- Produces: `runExample(code: string): Promise<ExampleOutput>`, `type ExampleOutput = { text: string; isError: boolean }`

- [ ] **Step 1:** `shared-interpreter.test.ts`(인터프리터는 가짜로 주입): 첫 호출만 `loadInterpreter`를 부름; 실행마다 `reset()` 뒤 `execute(code, { timeoutMs: 5000 })`; stdout `"hi"` → `{text:"hi", isError:false}`; 성공인데 stdout 빈 값 → `"(실행 완료 - 출력 없음)"`; exitCode 1·stderr `"E"` → `{text:"E", isError:true}`; exitCode 1·stderr 빈 값 → `"실행 오류"`; execute가 던지면 `"실행 실패: <message>"`. 주입은 `createExampleRunner(load: () => Promise<HongIkInterpreter>)`가 `runExample`을 돌려주는 모양으로 하고, 모듈은 `loadInterpreter`로 만든 기본 인스턴스를 export한다. 로드가 실패하면 다음 실행에서 다시 로드한다.
- [ ] **Step 2:** 실패 확인 → 구현 → 통과.
- [ ] **Step 3:** InlinePlayground가 `runExample`만 부르게 바꾼다.
- [ ] **Step 4:** e2e 추가: 같은 페이지의 두 예제를 차례로 실행해 둘 다 기대 출력; 편집해서 `동안 (참) { }` 같은 무한 루프로 바꾼 예제가 오류 상자로 끝나고 그동안 다른 버튼이 클릭된다(실제 문법은 hong-ik 문서의 while 예제를 따른다). `pnpm turbo run build --force` 뒤 e2e 통과.
- [ ] **Step 5:** 커밋 `refactor: 문서 예제가 플레이그라운드와 같은 Worker 런타임으로 실행된다`

### Task 11: RunCode가 `#code=` 링크를 만든다 (의도한 동작 변화)

**Files:**
- Modify: `RunCode.vue`(`playgroundBase`·`encodeURIComponent` 삭제, `buildShareUrl(code, PLAYGROUND_PATH)` 사용)
- Modify: `apps/site/src/lib/share-link.ts`(필요하면 상대 기준 링크를 만들 수 있게. 지금 `buildShareUrl`은 base 문자열을 그대로 앞에 붙이므로 `PLAYGROUND_PATH`를 넘기면 된다)

- [ ] **Step 1:** Task 8의 RunCode e2e가 새 링크로도 통과하는지 확인하고, 링크 href가 `/playground/#code=`로 시작한다는 단언을 더한다.
- [ ] **Step 2:** 커밋 `refactor: 문서의 실행해보기 링크를 플레이그라운드 공유와 같은 #code= 형식으로 만든다`, push·PR(동작 변화 둘을 본문에 밝힘)·CI·머지.

## PR 4. 플레이그라운드 역할 분리 (`refactor/playground-roles`)

### Task 12: store를 관심사별 slice로

**Files:**
- Create: `apps/site/src/features/playground/store/tabs.ts`, `execution.ts`, `preferences.ts`, `selectors.ts`, `persisted-state.ts`(지금 `loadPersistedState`와 저장 키 상수), 각 `*.test.ts`
- Delete: `store/playgroundSlice.ts`
- Modify: `store/store.ts`(reducer `{ tabs, execution, preferences }`), `persistMiddleware.ts`, 모든 `useAppSelector`·dispatch 사용처

**Interfaces:**
- Produces: tabs 액션 `initTabs(RehydrateState)`, `setActiveCode(string)`, `addTab()`, `removeTab(id)`, `switchTab(id)`, `renameTab({id,name})`; execution 액션 `startRun()`, `appendOutput(string)`, `clearOutput()`, `finishRun({ executionTimeMs: number | null })`, `setErrorLine(number|null)`; preferences 액션 `toggleTheme()`, `setTheme(Theme)`; `selectActiveCode(state: RootState): string`, `selectActiveTab(state): Tab`. 상태 칸 이름(`tabs`, `activeTabId`, `outputLines`, `outputCharCount`, `isRunning`, `executionTimeMs`, `errorLine`, `theme`)은 지금과 같다. 액션 이름은 위가 기준이고, 지금 이름(`setCode`, `setIsRunning`, `setExecutionTime`)과 다르면 위를 쓴다.

- [ ] **Step 1:** 테스트 먼저: `appendOutput`의 10만 자 잘림과 안내 문구 한 번만(지금 동작), 끝 빈 줄 하나 버림; `removeTab`이 마지막 탭은 안 지움·활성 탭을 지우면 같은 자리 다음 탭이 활성; 활성 아닌 탭을 지워도 `selectActiveCode`가 그대로; `renameTab` 빈 이름이면 유지; `loadPersistedState`가 저장된 탭·활성 탭·테마를 돌려주고 깨진 JSON이면 기본 탭, 탭 저장값이 없고 옛 키가 있으면 그 코드로 기본 탭.
- [ ] **Step 2:** 실패 확인 → 구현 → 통과. 사용처를 바꾸고 `code` 칸과 `updateTabCode`는 없앤다.
- [ ] **Step 3:** 검증 묶음 통과.
- [ ] **Step 4:** 커밋 `refactor: 플레이그라운드 store를 탭·실행·환경설정으로 나누고 활성 탭 코드는 selector로 읽는다`

### Task 13: 옛 저장 키 쓰기 중단 (의도한 동작 변화)

**Files:**
- Modify: `store/persistMiddleware.ts`(옛 키 쓰기와 주석 삭제), `store/persistMiddleware.test.ts` 생성

- [ ] **Step 1:** 테스트: 코드를 바꾸고 디바운스(300ms, fake timer)를 지나면 탭·활성 탭 키는 쓰이고 `hongik-playground-code`는 쓰이지 않는다. 실패 확인 → 삭제 → 통과.
- [ ] **Step 2:** 커밋 `refactor: 읽는 곳이 없어진 옛 코드 저장 키에 더는 쓰지 않는다`

### Task 14: 실행 수명을 hook으로

**Files:**
- Create: `apps/site/src/features/playground/hooks/use-code-runner.ts`, `parse-error-line.ts`(+`parse-error-line.test.ts`)
- Modify: `Header.tsx`

**Interfaces:**
- Produces: `useCodeRunner(): { run: () => Promise<void>; stop: () => void; isRunning: boolean }`, `parseErrorLine(stderr: string): number | null`

- [ ] **Step 1:** `parseErrorLine` 테스트: `"줄 3에서"`→3, `"Line 12"`→12, `"[7:2] 오류"`→7, 없음→null. 옮기고 통과.
- [ ] **Step 2:** 미리 로드·실행·중지·해제·`AbortController`를 hook으로 옮긴다. `AbortController`는 중지 뒤 늦게 온 결과를 버리는 용도만 남는다(지금 동작).
- [ ] **Step 3:** e2e 통과(실행 테스트가 이 경로를 지난다).
- [ ] **Step 4:** 커밋 `refactor: 상단 바에서 코드 실행 수명을 useCodeRunner로 뗀다`

### Task 15: 단축키·도움말·공유를 떼기

**Files:**
- Create: `hooks/use-keyboard-shortcuts.ts`, `ShortcutHelpDialog.tsx`, `hooks/use-share-link.ts`
- Modify: `Header.tsx`

**Interfaces:**
- Produces: `useKeyboardShortcuts(handlers: { run: () => void; format: () => void; toggleHelp: () => void }): void`, `ShortcutHelpDialog({ open, onOpenChange, onReplayTutorial })`, `useShareLink(code: string): { share: () => Promise<void>; toast: string | null }`

- [ ] **Step 1:** 떼어 낸 뒤 `Header`에는 버튼 배치와 hook 연결만 남는지 본다(목표 150줄 안팎).
- [ ] **Step 2:** 검증 묶음 통과, 브라우저에서 Ctrl+Enter·Ctrl+Shift+F·`?`·공유 토스트를 손으로 확인(Playwright로 대신해도 된다).
- [ ] **Step 3:** 커밋 `refactor: 단축키·도움말 창·공유 링크를 상단 바에서 뗀다`

### Task 16: Playground의 크기 조절과 초기 로드를 떼기

**Files:**
- Create: `hooks/use-panel-ratio.ts`, `hooks/use-initial-code.ts`
- Modify: `Playground.tsx`

**Interfaces:**
- Produces: `usePanelRatio(): { leftRatio: number; containerRef: RefObject<HTMLDivElement>; startDrag: (e: React.MouseEvent) => void; resetRatio: () => void }`(저장 키 `playground-panel-ratio`, 20–80, 기본 50 그대로), `useInitialCode(): void`(저장소 복원 → 공유 링크 우선 → hashchange 구독)

- [ ] **Step 1:** 옮기고 검증 묶음 통과.
- [ ] **Step 2:** 커밋 `refactor: 플레이그라운드에서 패널 크기 조절과 초기 코드 불러오기를 hook으로 뗀다`, push·PR(옛 키 동작 변화 밝힘)·CI·머지.

## PR 5. 키워드 표 (`refactor/keyword-table`)

### Task 17: 키워드 표 하나에서 하이라이팅과 자동완성을 만든다

**Files:**
- Create: `apps/site/src/features/playground/editor/hongik-keywords.ts`, `hongik-keywords.test.ts`
- Modify: `editor/hongik-language.ts`, `editor/hongik-completions.ts`

**Interfaces:**
- Produces: `type HighlightGroup = "controlKeywords" | "typeKeywords" | "declarationKeywords" | "selfKeywords" | "constantLiterals" | "builtinFunctions"`(지금 Monarch에 있는 배열 이름을 그대로 쓴다, 실제 이름은 `hongik-language.ts`에서 확인), `interface HongikKeyword { word: string; highlight: HighlightGroup | null; completion: { detail: string } | null }`, `HONGIK_KEYWORDS: readonly HongikKeyword[]`, `wordsIn(group: HighlightGroup): string[]`, `keywordCompletionItems(): { label: string; detail: string; insertText: string; kind: "Keyword" }[]`

- [ ] **Step 1:** 테스트를 먼저 지금 값으로 고정한다: 바꾸기 전 `hongikTokensProvider`의 각 분류 배열과 `keywordCompletions`를 테스트 안에 글자로 적고, `wordsIn(...)`·`keywordCompletionItems()`가 순서까지 같다고 단언한다.
- [ ] **Step 2:** 표를 만들고 두 파일이 표에서 만들게 바꾼다. 통과 확인.
- [ ] **Step 3:** 검증 묶음 통과.
- [ ] **Step 4:** 커밋 `refactor: 언어 키워드를 표 하나로 두고 하이라이팅과 자동완성을 거기서 만든다`, push·PR·CI·머지.
