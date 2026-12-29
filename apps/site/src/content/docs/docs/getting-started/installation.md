---
title: "설치 & 빌드"
description: "Windows, macOS, Linux에서 홍익 소스를 받아 빌드하고 파일을 실행하는 방법을 안내합니다."
---

:::tip[설치 없이 써 보기]
[플레이그라운드](/playground/)에서는 설치 없이 브라우저에서 바로 코드를 실행할 수 있습니다. `입력`과 `가져오기`도 됩니다. 컴퓨터에 있는 파일을 읽고 쓰거나 실행 중에 값을 주고받으려면 아래처럼 직접 빌드하세요.
:::

## 필요한 환경

- **C++ 컴파일러**: C++26을 지원하는 최신 컴파일러 (네이티브 빌드는 `CMAKE_CXX_STANDARD 26`)
  - 예: GCC 13 이상, 최신 Clang / Apple Clang, Visual Studio 2022(MSVC)
- **CMake**: 3.28 이상
- **Git**: 저장소 클론용
- **인터넷 연결**: 처음 구성할 때 CMake가 Google Test 등 의존성을 내려받습니다
- (선택) WASM 빌드: [Emscripten](https://emscripten.org/) — WASM 타깃은 C++20으로 컴파일됩니다 (`scripts/build-wasm.sh`)

## 설치 단계

### 1. 저장소 클론

```bash
git clone https://github.com/hongik2023graduationproject/hong-ik.git
cd hong-ik
```

### 2. 빌드 구성

```bash
cmake -B cmake-build-debug
```

옵션:
- Release 빌드: `cmake -B cmake-build-release -DCMAKE_BUILD_TYPE=Release`

### 3. 빌드

```bash
cmake --build cmake-build-debug
```

빌드 완료 후 다음 위치에서 실행 파일을 찾을 수 있습니다:
- **인터프리터**: `cmake-build-debug/HongIk`
- **테스트**: `cmake-build-debug/HongIkTests`
- **Language Server** (VSCode 확장용, 선택): `cmake --build cmake-build-debug --target hongik-lsp`

## 테스트 실행

전체 테스트 실행:
```bash
ctest --test-dir cmake-build-debug
```

특정 테스트만 실행 (예: 렉서 테스트):
```bash
cmake-build-debug/HongIkTests --gtest_filter="LexerTest.*"
```

## 기본 사용법

### 파일 실행

```bash
./cmake-build-debug/HongIk filename.hik
```

기본 실행 엔진은 바이트코드 VM입니다. 파일은 한 번에 하나만 실행합니다.

### REPL 모드

```bash
./cmake-build-debug/HongIk
```

대화형 쉘에서 한 줄씩 코드를 실행합니다:
```text
>>> 정수 x = 10
>>> 출력(x)
10
>>> 종료하기
```

자세한 내용은 [REPL 모드](/docs/getting-started/repl/)를 참고하세요.

### 명령줄 옵션

| 옵션 | 설명 |
|------|------|
| (없음) | 바이트코드 VM으로 실행 (기본) |
| `--eval` | 트리워킹 인터프리터로 실행. |
| `--vm` | 바이트코드 VM으로 실행. 기본이므로 적지 않아도 됨 |
| `--type-check=off\|warn\|strict` | 실행 전 정적 타입 검사. 기본 `warn`은 `type-warning[...]`을 출력하고 그대로 실행, `strict`는 `type-error[...]`를 출력하고 실행하지 않음, `off`는 검사 생략 |
| `--help` | 사용법과 옵션 보기 |

```bash
./cmake-build-debug/HongIk --eval filename.hik
./cmake-build-debug/HongIk --type-check=strict filename.hik
```

옵션을 잘못 적으면 실행하지 않습니다. `--evl`은 `알 수 없는 옵션: --evl (쓸 수 있는 옵션은 --help로 봅니다)`로 알립니다. 두 실행 엔진의 차이는 [바이트코드 VM](/docs/language-reference/vm/)을 참고하세요.

### 종료 코드

파일을 끝까지 실행하면 종료 코드가 0이고, 다음 경우에는 1입니다:

- 문법 오류나 실행 오류로 멈춤
- 파일을 열 수 없음
- 파일을 둘 이상 적거나 모르는 옵션을 적음
- `--type-check=strict`에서 타입 오류를 찾음

셸 스크립트와 CI에서 실패를 알 수 있습니다:

```bash
./cmake-build-debug/HongIk filename.hik && echo "성공"
```

## 플랫폼별 가이드

### Windows

```bash
# Visual Studio 2022를 사용하는 경우
cmake -B cmake-build-debug -G "Visual Studio 17 2022"
cmake --build cmake-build-debug
```

Visual Studio 생성기는 구성별 하위 폴더를 만들므로 실행 파일은 `cmake-build-debug\Debug\HongIk.exe`에 생깁니다.

### macOS

```bash
# Homebrew로 필요 도구 설치
brew install cmake

# 빌드
cmake -B cmake-build-debug
cmake --build cmake-build-debug
```

### Linux

```bash
# 필요한 패키지 설치 (배포판의 GCC가 13 미만이면 더 새 버전을 설치하세요)
sudo apt-get install cmake build-essential

# 빌드
cmake -B cmake-build-debug
cmake --build cmake-build-debug
```

## 트러블슈팅

**CMake 버전 오류**
```text
CMake 3.28 or higher is required.
```
해결: CMake 3.28 이상을 설치하고 버전을 확인하세요.
```bash
cmake --version
```

**C++ 컴파일 오류**

C++26 표준 옵션을 모르는 오래된 컴파일러에서는 구성이나 컴파일이 실패합니다. 컴파일러를 최신 버전으로 업그레이드하세요(C++ 표준을 낮추는 옵션으로는 빌드되지 않습니다).

**빌드 폴더 캐시 문제**
```bash
# 빌드 폴더 완전 삭제 후 재빌드
rm -rf cmake-build-debug
cmake -B cmake-build-debug
cmake --build cmake-build-debug
```

## 다음 단계

설치가 완료되었습니다! 이제:
- [첫 프로그램](/docs/getting-started/first-program/)을 작성해보세요
- [언어 레퍼런스](/docs/language-reference/types/)로 문법을 배우세요
