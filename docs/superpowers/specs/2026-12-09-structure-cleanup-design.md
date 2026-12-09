# hongik-new-web 구조 정리 설계

## 의도

앞으로 기능을 계속 붙일 포트폴리오 저장소다. 구조만 보고 "이 기능은 어디에 들어가는가"가 보이게 하고, 바꾼 이유가 PR마다 남게 한다. 판정 기준은 폴더 경계 = 역할 경계, 한 사실은 한 곳, 쓰는 곳 없는 코드·설정은 지운다.

## 목표

- 쓰지 않는 공유 패키지(`packages/ui`, `packages/core`)를 없애 워크스페이스를 site·wasm·eslint-config 셋으로 줄인다.
- 문서 예제 실행(`InlinePlayground.vue`)이 플레이그라운드와 같은 `@hongik/wasm` 런타임을 쓴다.
- 플레이그라운드 컴포넌트마다 역할을 하나로 둔다(`Header`는 상단 바만 그린다).
- 언어 키워드, 코드 추출, 공유 링크 형식, 활성 탭 코드가 각각 한 곳에서 나온다.

## 비목표

- 화면 모양·문구·단축키·공유 링크 형식(`#code=`)은 바꾸지 않는다.
- `@hongik/wasm`의 파일 API(`writeFile`·`readFile`·`fileExists`·`deleteFile`)와 `getTokens`는 WASM 바인딩과 짝을 맞춘 겉면이라 그대로 둔다.
- `hik.tmLanguage.json`(hong-ik 저장소 문법 사본)은 이번에 손대지 않는다. hong-ik 점검 때 함께 본다.
- 손대지 않는 파일의 주석은 그대로 둔다.
- 커밋 이력은 다시 쓰지 않는다.

## 실패로 보는 것

- 기존 링크(`/#code=`, `/?code=`, `/?share=`)가 동작하지 않게 되는 것.
- 문서 예제 실행 결과 문구(출력, "(실행 완료 - 출력 없음)", 오류 메시지)가 달라지는 것.
- 리팩터링 PR에 동작 변경이 섞여 무엇이 바뀌었는지 리뷰로 가를 수 없는 것. 의도한 동작 변화는 PR 3의 둘(예제 실행이 Worker로, 문서의 "실행해보기" 링크가 `#code=` 형식으로)과 PR 4의 하나(옛 저장 키에 쓰기 중단)뿐이다. 둘은 커밋을 따로 두고 PR 본문에 밝힌다. 옛 `?code=` 링크는 `readSharedCode`가 계속 읽는다.

## 제약

- pnpm 9.15.9, Node 24 기준. 검증은 `pnpm turbo run typecheck lint test build`와 e2e(`pnpm --filter @hongik/site e2e`).
- WASM 런타임은 hong-ik 릴리스에서 받는다(`WASM_DEST=apps/site/public ./scripts/sync-wasm.sh`). 로컬 e2e 전에 받아 둔다.
- 해시 없는 워커·WASM 파일의 no-cache, 워커가 classic 스크립트여야 한다는 제약(`packages/wasm/src/hongik-worker.ts`)은 유지한다.
- 옮기는 파일은 `git mv`로 옮겨 이력을 잇는다.
- 손대는 운영 코드 파일의 주석은 지우고, 지우면 깨지는데 코드로 안 보이는 이유는 테스트로 옮긴다.

## 진행 방식 (Approaches)

| 안 | 내용 | 판단 |
|---|---|---|
| A. 점검표 → 선택 → PR 분할 | 기준 파일의 절별로 점검표를 만들고 고른 항목을 PR로 나눈다 | 채택. 판단이 PR마다 남고, 기준 적용 방식을 고치기 전에 한 번에 정한다 |
| B. 찾는 대로 하나씩 | 걸리는 곳마다 바로 PR | 뒤에 찾은 것 때문에 앞 결정을 뒤집기 쉽다 |
| C. 목표 구조를 그려 한 번에 이동 | 큰 그림부터 옮긴다 | 변경이 커 리뷰가 어렵고 함수·이름 수준이 남는다 |

## 참고한 구조

| 레퍼런스 | 가져온 것 |
|---|---|
| [bulletproof-react 「Project Structure」](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md) | 기능별 폴더(`features/<기능>`), 기능끼리는 서로 import하지 않고 위층에서 조립, 여러 기능이 쓰는 것만 공용 폴더(`lib/` 등)로 올림, 경계는 ESLint `import/no-restricted-paths`로 막음, barrel 파일을 두지 않음 |
| [rust-lang/rust-playground `ui/frontend`](https://github.com/rust-lang/rust-playground/tree/main/ui/frontend) | store를 관심사별 reducer(`reducers/code.ts`·`output`·`configuration` 등)로 나누고 파생 값은 `selectors/`에서 계산 |
| [microsoft/TypeScript-Website `packages/`](https://github.com/microsoft/TypeScript-Website/tree/v2/packages) | 플레이그라운드와 문서 예제가 같은 실행 패키지(`sandbox`)를 씀. 패키지는 소비자가 여럿이거나 빌드가 따로일 때만 둠 |

이 저장소에 맞춘 판단:

- 앱이 하나라 공용 패키지는 빌드가 따로인 `@hongik/wasm`(classic 워커 빌드)만 남긴다. TypeScript-Website처럼 패키지를 여럿 두는 것은 소비자가 여럿일 때의 모양이라 따르지 않는다.
- 사이트 안은 bulletproof-react의 기능별 폴더를 따른다. 기능은 `playground`(React 섬)와 `docs-examples`(문서 예제 실행 Vue 컴포넌트) 둘이고, 둘이 같이 쓰는 공유 링크는 `src/lib/`로 올린다. 기능 폴더 안에 bulletproof의 하위 폴더(api·components·hooks·stores·types·utils)를 다 두지 않고 지금 있는 것(`editor/`·`store/`·`ui/`·`data/`)만 둔다.
- Starlight가 정한 자리(`src/content/`, 컴포넌트 덮어쓰기 `Footer.astro`, `ec.config.mjs`가 읽는 문법 파일)는 Astro 관례를 따라 그대로 둔다.

## 변경 (PR 단위)

### PR 1. 죽은 패키지와 설정

1. `packages/ui` 삭제. import하는 곳이 없다.
2. `packages/core` 해체.
   - `WasmExecutionResult`는 `packages/wasm`으로 옮긴다(쓰는 곳이 wasm뿐).
   - `formatCode`와 그 테스트는 `apps/site/src/components/playground/` 아래로 옮기고, `Header.tsx` 안의 사본을 지운다.
   - 나머지(`PlaygroundState`·`ExecutionRecord`·`CodeExample`·`PlaygroundConfig`, 예제 데이터, `validateSyntax`)는 쓰는 곳이 없어 지운다.
   - `Header.tsx`의 "shared-chunk caching" 주석이 말하는 문제는 사본을 두는 이유였다. 사이트 안 모듈이 되면 공유 청크 문제가 없는지 빌드 결과로 확인한다.
3. 실행 모드 `"api"`와 그 배지 색을 지운다(백엔드 실행이 없다). 배지 자체를 남길지는 빌더가 화면을 보고 정하되, 남기면 `wasm` 하나만 그린다.
4. 루트 `package.json`의 `workspaces`를 지운다(pnpm은 `pnpm-workspace.yaml`을 읽는다). 루트 `tsconfig.json` paths에서 ui·core를 지운다.
5. CI에 typecheck 단계를 더한다.
6. `@hongik/eslint-config`에서 소비자가 없어지는 설정을 정리한다(`react.js`는 지금 `packages/ui`만 쓴다. PR 2에서 사이트가 쓰면 남긴다).
7. 문서 갱신: `ARCHITECTURE.md` 워크스페이스 표, PR 템플릿의 워크스페이스 목록, `CONTRIBUTING.md`에서 core·ui를 언급하는 곳.

### PR 2. 사이트 폴더 구조와 경계

8. 사이트 코드를 기능별 폴더로 `git mv`한다. 파일 내용은 import 경로만 바꾼다.
   - `src/components/playground/` → `src/features/playground/`
   - `src/components/docs/InlinePlayground.vue`·`RunCode.vue` → `src/features/docs-examples/`
   - `src/components/playground/lib/share.ts`(+테스트) → `src/lib/share-link.ts` 쪽(두 기능이 같이 쓴다. 이름은 빌더 판단)
   - `Footer.astro`·`hik.tmLanguage.json`은 Starlight 자리라 `src/components/docs/`에 둔다
   - 문서 `.mdx`의 `../../../../components/docs/...` 상대 경로는 tsconfig 별칭으로 바꾼다
9. 사이트에 ESLint를 켠다: `apps/site`에 eslint 설정과 `lint` 스크립트를 두어 `pnpm lint`가 사이트도 검사하게 한다(지금은 packages만 검사한다). React 규칙은 `@hongik/eslint-config/react`를 쓴다. 켰을 때 나오는 기존 위반은 이 PR에서 고치되, 고치는 것이 동작을 바꾸면 그 규칙만 끄고 PR 본문에 적는다.
10. 기능 경계 규칙을 더한다: `features/playground`와 `features/docs-examples`는 서로 import하지 않는다(`import/no-restricted-paths` 또는 같은 일을 하는 규칙). 위반 예를 하나 심어 규칙이 잡는 것을 확인한 뒤 지운다.

### PR 3. 문서 쪽 실행

11. `InlinePlayground.vue`가 자체 WASM 로더 대신 `@hongik/wasm`의 `loadInterpreter`를 쓴다. 페이지의 모든 예제가 인스턴스 하나를 나눠 쓰고, 실행마다 `reset()` 뒤 `execute(code, { timeoutMs: 5000 })`. 출력 규칙은 지금과 같다: 성공이면 stdout 또는 "(실행 완료 - 출력 없음)", 실패면 오류 메시지(비었으면 "실행 오류"), 예외면 "실행 실패: …". 인터프리터 응답 JSON이 깨진 경우의 문구는 `@hongik/wasm`의 예외 문구에 "실행 실패: "가 붙는 것으로 바뀌는 것을 받아들이고, wasm 패키지는 고치지 않는다. 의도한 동작 변화: 실행이 Web Worker로 옮겨 가 긴 실행에도 페이지가 멈추지 않는다.
12. 코드 블록에서 코드를 뽑는 `extractCode`를 `src/features/docs-examples/` 아래 TS 모듈 하나로 모으고, 두 Vue 파일이 가져다 쓴다. 테스트를 붙인다(복사 버튼 `data-code`의 U+007F 구분자, `.ec-line` 이어 붙이기, 일반 `pre code`).
13. `RunCode.vue`가 옛 `?code=` 대신 PR 2에서 `src/lib/`로 올린 공유 링크 모듈의 `buildShareUrl`로 `#code=` 링크를 만든다.

### PR 4. 플레이그라운드 역할 분리

14. `Header.tsx`에서 실행 수명(인터프리터 미리 로드·실행·중지·해제)을 hook 하나로 뗀다. 단축키 처리와 도움말 창도 각각 뗀다. `Header`는 버튼 배치와 hook 연결만 남는다.
15. `Playground.tsx`에서 패널 크기 조절과 저장소 복원·공유 링크 읽기를 각각 hook으로 뗀다.
16. store를 rust-playground처럼 관심사별 slice로 나눈다: 탭(탭 목록·활성 탭), 실행(출력·실행 중·실행 시간·오류 줄), 환경설정(테마). 지금의 `code` 칸은 지우고 활성 탭 코드는 selector로 읽는다. 쓰는 곳 없는 `updateTabCode`를 지운다. 저장되는 localStorage 키(탭·활성 탭·테마)는 그대로 둔다. 옛 키(`hongik-playground-code`)는 탭 저장값이 없을 때 옮겨 오는 읽기만 남기고, 바뀔 때마다 쓰던 것은 지운다(읽는 쪽이던 Next.js 앱이 없다). 이 쓰기 제거는 PR 4의 의도한 동작 변화로 커밋을 따로 두고 본문에 밝힌다.

### PR 5. 키워드 표

17. 언어 키워드를 표 하나(단어·분류·설명)로 두고, Monaco 토큰 규칙(`hongik-language.ts`)의 분류별 배열과 자동완성(`hongik-completions.ts`)의 키워드 항목을 그 표에서 만든다. 내장 함수·스니펫 목록은 이번 범위가 아니다. 표의 항목은 하이라이팅 분류(제어·타입·선언·자기 참조·리터럴·내장 함수 등 지금 Monarch에 있는 분류)와 자동완성 노출 여부를 따로 가진다. 만든 배열과 자동완성 키워드 목록은 지금 값과 같아야 하고(테스트로 대조), 화면 색은 바뀌지 않는다. 예: `오류`는 하이라이팅은 내장 함수, 자동완성은 키워드 그대로, `참`·`거짓`·`없음`은 리터럴 분류이면서 자동완성에 나온다. (빌더 확인 뒤 정한 것)

## 빌더에게 맡기는 것

- hook·파일 이름과 정확한 위치(이 저장소의 기존 이름 짓기를 따른다).
- 테스트 보강 범위: 옮기거나 새로 만든 순수 함수(`formatCode`, `extractCode`, 키워드 표에서 만든 배열)는 단위 테스트를 둔다. 컴포넌트 분리는 기존 e2e와 단위 테스트가 통과하는 것으로 확인한다.
- PR 순서는 1 → 2 → 3 → 4 → 5. 폴더 이동(PR 2)을 앞에 두어 뒤 PR이 최종 자리에서 고친다. 각 PR은 앞 PR이 합쳐진 main에서 딴다.

## 커밋과 PR

- 커밋 제목은 이 저장소 최근 방식대로 `종류: 무엇을 ~한다` 한 줄, 한국어 평서형, 본문·꼬리말 없음(예: `chore: 쓰지 않는 packages/ui를 지운다`). 커밋은 논리 단위로 나눈다.
- 작성자 이메일은 `98kimsungmin@naver.com`. 커밋은 파일 경로를 하나씩 주고, 커밋 뒤 `git show --stat HEAD`로 확인한다.
- PR 본문 첫 문장은 한 일을 과거형으로("정리했습니다"), 변경이 여럿이면 "주요 변경 사항" 소제목 아래 목록. 생성 도구 문구를 넣지 않는다.
