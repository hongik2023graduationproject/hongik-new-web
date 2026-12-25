# Changelog

이 모노레포의 주요 변경 사항을 기록합니다. [Keep a Changelog](https://keepachangelog.com/ko/1.0.0/) 형식을 따릅니다.

## [Unreleased] - 2026-05-19

### 변경 (Changed): 조사를 먼저 배우기
- **튜토리얼**: `변수와 타입` 다음에 `조사로 부르기`를 더했다. `함수 작성하기`에서는 내 함수에 조사를 정하는 법을 배운다.
- **시작하기**: 소개의 첫 특징과 예제를 조사로 부르기로 바꾸고, 첫 프로그램에 `출력(이름)`과 `이름을 출력`을 나란히 두었다.
- **플레이그라운드**: 처음 열리는 코드를 소개 페이지의 인사 예제로 바꿨다. 전에 저장된 코드는 그대로 둔다.

### 수정 (Fixed): 키보드와 화면 낭독기
- **에디터에서 나가기**: 에디터에 들어간 Tab이 나오지 못하던 문제. Esc를 누른 다음 Tab을 누르면 다음 자리로, Shift+Tab을 누르면 앞자리로 나간다. 자동 완성이나 찾기 창이 열려 있으면 Esc는 그 창만 닫는다. `Ctrl+M`(Mac은 `Ctrl+Shift+M`)으로 Tab이 늘 초점을 옮기게 할 수도 있다.
- **주석 토글**: 도움말에 적힌 `Ctrl+/`가 동작하지 않던 문제.
- **실행 결과**: 플레이그라운드의 콘솔과 문서 예제가 실행 결과를 화면 낭독기에 알린다. 출력이 없는 코드를 실행하면 콘솔에 `실행 완료 - 출력 없음`이 나온다. 에디터와 문서 편집 칸에 한국어 이름을 붙였다.

### 수정 (Fixed): 문서의 틀린 문장과 읽기
- **틀린 문장**: 필드에 쓰는 복합 대입과 여러 줄에 나눠 쓴 배열은 된다고 바로잡고, 사전과 타입 문서의 옛 오류 문장을 지금 문장으로 바꿨다. 보간 식 안의 따옴표는 이스케이프 없이 쓴다.
- **빠진 설명**: 들여쓰기는 4칸이고, 사전의 키는 문자열이고, `정렬`과 `뒤집기`는 새 값을 돌려준다고 적었다. `생산`은 값을 모두 모은 뒤 반복을 시작한다고 적었다.
- **예제**: 내장 함수 `합계`를 가리던 변수 이름을 바꿨다.
- **연산자**: 본문과 표, 실행 예제의 편집 칸과 출력에서 `==`와 `!=`가 한 글자로 합쳐져 보이던 문제.
- **휴대폰**: 표 머리가 한 글자마다 줄을 바꾸던 문제.

### 추가 (Added): 조사로 부르기
- **문서와 예제**: `이름을 출력`, `명단에 "영희"를 추가`처럼 조사로 함수를 부르는 법을 새 페이지와 플레이그라운드 예제로 더했다. 소개 페이지의 첫 예제와 문법 표도 조사로 쓴다.
- **편집기**: `끝까지`, `명단에서`처럼 붙여 쓴 문법 낱말을 칠한다.
- **문서**: 가져온 함수를 조사로 부르는 법과 `이/가`, `철수의 잔액`처럼 `의`로 객체를 읽는 법을 더했다. 정렬이 기준 함수를 받는다고 바로잡았다.
- **예제**: 객체를 조사로 다루는 `계좌 이체`를 더하고, 소개 페이지의 클래스 예제를 `의`로 썼다.

### 변경 (Changed): tolelom.xyz와 같은 톤
- **색**: 파란 바탕을 걷고 검정·크림·라임으로 바꿨다. 소개 페이지는 늘 어둡고, 문서와 플레이그라운드는 밝은 화면도 있다. 라임은 문장을 감싸는 키워드와 누르는 것에만 쓴다.
- **글꼴**: 본문과 제목, 코드의 한글을 Pretendard로 바꿨다.
- **로고와 공유 이미지**: 같은 색으로 다시 그렸다.

### 변경 (Changed): 새 디자인
- **소개 페이지**: 원고지 칸과 구획선을 걷고, 파란 첫 화면에 큰 제목과 어두운 편집기를 둔다. 문법 표는 문장을 감싸는 낱말(`만약`…`라면`, `부터`…`까지`)을 색 조각으로 보여 준다.
- **글꼴**: 본문과 제목을 Wanted Sans로, 코드의 영문과 숫자를 JetBrains Mono로 바꿨다. 코드에서 한글 한 자는 더 이상 영문 두 자 너비가 아니다.
- **플레이그라운드와 문서**: 편집기와 콘솔을 둥근 판으로 나누고, 문서의 구획선을 줄였다. 로고와 공유 이미지도 새로 그렸다.

### 추가 (Added): 한 번에 담기, 끝 값 포함, 현재 시각
- **문서**: 여러 변수에 한 번에 담는 법, `까지 포함` 반복, 시각 함수 페이지를 더했다.
- **예제와 자동 완성**: 끝 값까지 세는 예제를 `까지 포함`으로 바꾸고, `현재시각`과 `까지 포함` 반복 틀을 자동 완성에 더했다.

### 변경 (Changed): 고칠 방법을 알려 주는 오류
- 소개 페이지의 오류 예와 오류 문서를 새 문장으로 바꾸고, 새 내장 함수 `합계`를 문서와 자동 완성에 더했다.

### 추가 (Added): 참과 거짓
- **논리 값**: 문서와 예제를 `참`·`거짓`으로 쓰고, 편집기가 두 낱말을 강조하고 자동 완성한다. `true`·`false`도 계속 쓸 수 있다.

### 추가 (Added): 플레이그라운드
- **입력**: 코드가 `입력`을 쓰면 콘솔 아래에 입력할 값을 적는 칸이 나온다. 한 줄씩 읽는다.
- **탭 사이의 `가져오기`**: 탭 이름이 파일 이름이다. `수학` 탭은 다른 탭에서 `가져오기 "수학.hik"`으로 부른다.
- **타입 경고**: 실행 전 검사에서 찾은 문제를 콘솔에 `[경고]`로 보여 준다.

### 변경 (Changed): 소개 페이지와 문서의 모양
- **소개 페이지**: 제목의 원고지 칸을 걷고, 실행 상자의 코드를 원고지에 쓴다(한글은 한 칸에 한 자, 영문과 숫자는 두 자). 코드와 결과를 나란히 두고, 문법 표의 코드에 색을 입혔다. 붉은색은 원고지 칸과 오류에만 쓴다.
- **공유 이미지**: 새 제목과 원고지 코드로 다시 그렸다.
- **처음 실행**: 실행 상자로 다가올 때 인터프리터를 미리 받고, 글루코드와 바이너리를 함께 받는다. 기다리는 동안 받는 중이라고 알린다.
- **글꼴**: 제목과 본문을 IBM Plex Sans KR로, 코드를 D2Coding으로 바꿨다. D2Coding은 빌드할 때 글자 묶음별로 나눠 화면에 나온 글자만 받는다.
- **문서**: 로고를 소개 페이지와 맞추고, 문법 페이지의 이름을 `반복 … 동안 (while)`처럼 한글 문법으로 적는다.

### 수정 (Fixed): 플레이그라운드
- **공유 링크**: 링크를 열면 쓰던 코드를 덮어쓰던 문제. 새 탭에 열고, 고친 뒤 새로고침해도 고친 내용이 남는다.
- **되돌리기**: 탭을 옮긴 뒤 되돌리면 앞 탭의 코드가 들어오던 문제. 탭마다 편집 기록을 따로 둔다.
- **저장된 탭**: 저장값 일부가 깨지면 플레이그라운드가 열리지 않던 문제. 읽을 수 있는 탭만 살린다.
- **코드 정리**: 주석이나 고르지 않은 들여쓰기가 있으면 블록 구조가 바뀌던 문제.
- **오류 표시**: 휴대폰에서 오류 줄이 표시되지 않던 문제, 다른 탭에 표시되던 문제, 출력이 잘리면 오류 문장까지 사라지던 문제.
- **탭 이름**: 같은 이름의 탭이 생겨 `가져오기`가 엉뚱한 탭을 부르던 문제. F2로도 이름을 바꾼다.
- **입력칸**: 가져온 탭만 `입력`을 쓸 때 칸이 나오지 않던 문제.
- **문서**: 실행 예제가 준비되는 순간 코드 블록의 스타일이 잠깐 사라지던 문제.

### 변경 (Changed): 새 언어 기능 반영
- **문서**: 고차 함수·`부모` 호출의 `--eval` 전용 안내를 걷고, 필드 대입, 클래스 타입 필드, 반복 간격, 사전 순회, 여러 줄 배열, 새 내장 함수를 설명한다. 오류 페이지를 새 오류 문장에 맞췄다.
- **플레이그라운드 예제**를 6개에서 10개로 늘렸다.
- **편집기**: `그리고`·`또는`과 `합치기`·`범위`·`값목록`·`되풀이`를 강조하고 자동 완성한다.

### 변경 (Changed): 원고지 디자인
- **소개 페이지**: 한글 코드를 첫 화면에 두고 그 자리에서 실행한다. 인터프리터(WASM)는 실행 버튼을 누를 때 받는다. 파이썬과 나란히 둔 문법 표, 한국어 오류 메시지 예, 빌드 명령을 더했다.
- **색과 글꼴을 한 곳에**: 소개·플레이그라운드·문서가 `apps/site/src/styles/tokens.css`를 함께 쓴다. 코드 글꼴(Nanum Gothic Coding)과 제목 글꼴(Hahmlet)은 npm 패키지로 자체 호스팅한다.
- **글꼴 무게**: 소개 페이지는 빌드할 때 실제로 쓰는 글자만 뽑은 글꼴을 쓴다(1.1MB → 0.25MB, `scripts/subset-fonts.mjs`).
- **플레이그라운드**: 처음 열면 시스템의 밝기 설정을 따른다. 처음 방문할 때 화면을 가리던 튜토리얼은 도움말에서 열 때만 나온다. 소개·문서로 가는 링크를 더했다.
- **편집기**: 자동 완성과 강조에 빠져 있던 `시작확인`·`끝확인`·`채우기`·`부분문자`·`JSON_파싱`·`JSON_직렬화`를 더하고, hong-ik 문법 파일과 테스트로 대조한다.
- **휴대폰**: 실행하면 콘솔로 넘어가 결과를 보여 준다. 보이지 않는 편집기를 하나 더 띄우던 문제를 고쳤다.
- **코드 정리**: 블록 뒤의 문장까지 블록 안으로 밀어 넣어 프로그램의 뜻을 바꾸던 문제를 고쳤다. 원본의 블록 구조를 지키고 폭만 맞춘다.
- **접근성**: 구분선을 화살표 키로 움직이고, 탭·예제 선택·주석 색의 이름과 대비를 고쳤다.
- **문서 홈**: 바로 실행해 보는 예제, 배우는 순서, 찾아보기 표로 다시 썼다.
- **공유 이미지**: 대부분의 서비스가 읽지 못하는 SVG를 PNG로 바꿨다.

### 변경 (Changed): Astro로 사이트 통합
- **플레이그라운드와 문서를 한 사이트로**: Next.js 플레이그라운드(`apps/playground`)와 별도 저장소의 VitePress 문서(hongik-docs)를 Astro 7 정적 사이트 `apps/site` 하나로 합쳤다. `/` 소개, `/playground/` 플레이그라운드(React 섬), `/docs/` 문서(Starlight, 46쪽, 한국어 검색).
- **주소 변경**: 플레이그라운드가 `/`에서 `/playground/`로 옮겼다. 예전 `/#code=`, `/?code=`, `/?share=` 링크는 소개 페이지가 `/playground/`로 넘긴다. 예전 문서 주소(hongik-docs.tolelom.xyz) → `/docs/` 대응표는 `apps/site/docs-redirects.txt` (리다이렉트는 서버 설정에서).
- **Monaco**: webpack 플러그인 대신 Vite `?worker`로 편집기 워커만 번들. CDN 요청 없음.
- **Tailwind**는 플레이그라운드 페이지에만 적용된다(문서·소개 페이지에는 Tailwind CSS가 없다).
- **배포**: 이미지 이름·태그·포트(3000)·arm64는 그대로. 내용만 `apps/site/dist`. nginx는 `/_astro/`를 장기 캐시하고, 리다이렉트를 상대 경로로 보낸다. COOP/COEP 헤더 제거(SharedArrayBuffer를 쓰지 않음).
- **CI**: Node 24 (Astro 7은 Node 22.23 이상 필요).


### 변경 (Changed): 백엔드 제거
- **공유 링크를 서버리스로 전환**: 코드를 lz-string(`compressToEncodedURIComponent`)으로 압축해 URL 프래그먼트 `/#code=<압축>`에 담는다. 프래그먼트는 서버로 전송되지 않는다. 링크가 8000자를 넘으면 복사 후 경고 토스트를 띄운다. 구현은 `apps/playground/src/lib/share.ts`.
- 구형 `?code=<urlencoded>` 링크는 계속 열린다. 구형 `?share=TOKEN` 서버 링크는 더 이상 불러올 수 없으며 콘솔에 안내 메시지를 띄운다.
- 이미 열린 탭에 `#code=` 링크를 붙여 넣어도(hashchange) 코드를 불러온다.
- `lib/api.ts`(`shareCode`, `fetchSharedCode`)와 `zod` 의존성 제거. 더 이상 백엔드(hongik-backend)가 필요 없다.
- `NEXT_PUBLIC_API_URL` 제거: `build.yml`, 루트/플레이그라운드 `.env.example`에서 삭제.
- `robots.ts`에서 존재하지 않는 `/api/`, `/share/` disallow 제거.

### 변경 (Changed): WASM-only 마이그
- `Header.tsx`의 백엔드 API fallback 제거: WASM-only 실행. WASM 미지원 브라우저(매우 드문 구형)에서는 사용 불가하지만, 사용자 코드가 서버에 도달하지 않으므로 서버 측 샌드박싱 격차 자체가 해소됨.
- `lib/api.ts`에서 `executeViaAPI`, `ExecuteRequest`, `ExecuteResponseSchema` 제거. `shareCode`와 `fetchSharedCode`는 그대로 유지.
- `apps/playground/public/hongik-wasm.{js,wasm}` untrack + `.gitignore` 추가. `build.yml`의 `pnpm install` 직후 `./scripts/sync-wasm.sh`가 hong-ik release에서 fetch.
- 전제 조건: hong-ik의 `WASM Publish` 워크플로가 1회 이상 실행되어 `wasm-latest` release가 존재해야 한다.
- 로컬 개발: `./scripts/sync-wasm.sh` 1회 실행 후 `pnpm dev`.

### 추가 (Added)
- `@hongik/playground`에 vitest 단위 테스트(`pnpm --filter @hongik/playground test`): 공유 링크 인코딩/디코딩 왕복(한글·이모지·빈 코드·대용량)과 구형 링크 처리.
- **Next.js 에러 페이지**: `apps/playground/src/app/{not-found,error,global-error}.tsx`. 이전에는 기본 빨간 에러 화면이 노출됐다.
- **SEO 풀 셋업**: `layout.tsx`에 OpenGraph + Twitter 카드 + 키워드/canonical/icons/viewport/metadataBase, Next.js 14 native `app/robots.ts` + `app/sitemap.ts`. `/share/*`는 임의 사용자 코드 노출 가능성으로 인덱싱 차단.
- **SVG favicon**: `public/favicon.svg` (한글 "ㅎ" 로고, prefers-color-scheme 대응). `.ico`/apple-touch-icon은 PNG 생성 후 추가 예정.
- **Playwright 스캐폴딩**: `apps/playground/{playwright.config.ts,e2e/smoke.spec.ts}` + npm 스크립트 + turbo 파이프라인. 활성화: `pnpm install` + `pnpm --filter @hongik/playground exec playwright install --with-deps chromium`.
- LICENSE (MIT), SECURITY.md, CONTRIBUTING.md, PR 템플릿, `.env.example`, Dependabot (npm/actions).
- 공유 ESLint 워크스페이스(`packages/eslint-config`)는 앞선 메인 PR 흐름에서 정착됨.

### 수정 (Fixed)
- `packages/wasm/src/index.ts`의 module-level `let requestId = 0`을 `loadInterpreter` 클로저 안으로 이동. 다중 인스턴스/HMR 재로드 상황에서 ID 충돌이 다른 인스턴스의 pending 핸들러를 잘못 매칭하던 위험 차단.
- CI `pnpm install --no-frozen-lockfile` → `--frozen-lockfile`. 락파일 드리프트가 사일런트로 통과되던 문제 차단.

### 리팩토링 (Refactor)
- `packages/wasm/src/types.ts`에 `WorkerRequestPayload` 신설: `Omit<WorkerRequest, 'id'>`가 유니온에서 분포되지 않던 문제 해결. `send()` 호출지점의 `as Omit<...>` 캐스트 7곳 제거.
- `hongik-worker.ts`의 `requireInterpreter` 반환 타입을 `{ ok: true; interp } | { ok: false; response }` discriminated union으로 변경. `'execute' in interp` duck-type 검사 제거.

### 운영/인프라 (Ops)
- LICENSE (MIT), SECURITY.md, CONTRIBUTING.md, PR 템플릿, Dependabot.
- `.env.example` 추가: `NEXT_PUBLIC_API_BASE_URL` 등.
