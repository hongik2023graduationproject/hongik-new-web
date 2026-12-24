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

세 화면이 `apps/site/src/styles/tokens.css`의 변수를 함께 씁니다. tolelom.xyz와 같은 검정·크림·라임입니다. 라임(`--ink`)은 키워드와 누르는 것에, 붉은색(`--danger`)은 오류에만 씁니다. 밝은 화면에서는 라임 대신 짙은 올리브를 씁니다. 소개 페이지는 `<html data-theme="dark">`로 늘 어둡습니다. 편집기(Monaco)와 문서 코드 블록은 CSS 변수를 읽지 못해 `src/lib/code-palette.ts`에 같은 값을 두고, 테스트가 둘을 대조합니다. 글꼴은 본문과 제목, 코드의 한글이 Pretendard, 코드의 영문과 숫자가 JetBrains Mono입니다. 소개 페이지는 `apps/site/scripts/subset-fonts.mjs`가 빌드할 때 쓰는 글자만 담아 만든 글꼴을 씁니다. 소개 페이지에 글을 쓰는 파일이 늘면 그 스크립트의 목록에도 더합니다.

## 실행 구조

- 백엔드 서버가 없습니다. 코드는 브라우저의 WASM 인터프리터(Web Worker)에서 실행됩니다.
- 공유 링크는 코드를 압축해 URL 프래그먼트(`/playground/#code=...`)에 담습니다. 예전 `/#code=`, `/?code=` 링크는 소개 페이지가 `/playground/`로 넘깁니다.
