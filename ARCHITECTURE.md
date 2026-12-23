# 구조

pnpm + Turborepo 모노레포입니다. 각 워크스페이스는 `package.json`을 가지며 turbo가 빌드 순서를 정합니다(`apps/site`는 `packages/wasm`에 의존).

## 워크스페이스

| 경로 | 패키지 | 내용 |
|---|---|---|
| `apps/site/` | @hongik/site | Astro 7 + Starlight 사이트. React(플레이그라운드)·Vue(문서 예제 실행 상자) 섬 |
| `packages/wasm/` | @hongik/wasm | WASM 인터프리터 래퍼와 Web Worker(`hongik-worker.js`) |
| `packages/eslint-config/` | @hongik/eslint-config | 공유 ESLint 설정 |
| `scripts/sync-wasm.sh` | | hong-ik 릴리스(`wasm-latest`)에서 WASM 런타임을 `apps/site/public`으로, 코드 블록 문법(`hongik.tmLanguage.json`)을 `apps/site/src/components/docs/`로 받기 |

## 페이지

| 경로 | 소스 |
|---|---|
| `/` | `apps/site/src/pages/index.astro`, 실행 상자는 `apps/site/src/features/landing/` |
| `/playground/` | `apps/site/src/features/playground/`(React 섬). 화면 구획마다 폴더 하나: `header/`, `editor/`, `console/`, `onboarding/`. 상태는 `store/` |
| `/docs/` | `apps/site/src/content/docs/docs/` |

## 색과 글꼴

세 화면이 `apps/site/src/styles/tokens.css`의 변수를 함께 씁니다. 원고지의 옅은 붉은 칸(`--grid`)은 소개 페이지의 코드 배경에, 푸른 잉크(`--ink`)는 누르는 것과 키워드에 씁니다. 편집기(Monaco)와 문서 코드 블록은 CSS 변수를 읽지 못해 `src/lib/code-palette.ts`에 같은 값을 두고, 테스트가 둘을 대조합니다. 글꼴은 본문과 제목이 IBM Plex Sans KR, 코드가 D2Coding입니다. `apps/site/scripts/subset-fonts.mjs`가 빌드할 때 소개 페이지에는 쓰는 글자만 담은 글꼴을, 문서와 플레이그라운드에는 글자 묶음별로 나눈 코드 글꼴을 만듭니다. 소개 페이지에 글을 쓰는 파일이 늘면 그 스크립트의 목록에도 더합니다.

## 실행 구조

- 백엔드 서버가 없습니다. 코드는 브라우저의 WASM 인터프리터(Web Worker)에서 실행됩니다.
- 공유 링크는 코드를 압축해 URL 프래그먼트(`/playground/#code=...`)에 담습니다. 예전 `/#code=`, `/?code=` 링크는 소개 페이지가 `/playground/`로 넘깁니다.
