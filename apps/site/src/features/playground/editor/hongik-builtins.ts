export interface BuiltinFunction {
  label: string;
  detail: string;
  documentation: string;
  insertText: string;
}

export const BUILTIN_FUNCTIONS: readonly BuiltinFunction[] = [
  {
    label: "출력",
    detail: "콘솔 출력 함수",
    documentation: '값을 콘솔에 출력합니다.\n\n예시: 출력("안녕")',
    insertText: "출력(${1:값})",
  },
  {
    label: "입력",
    detail: "사용자 입력 함수",
    documentation: '사용자로부터 입력을 받습니다.\n\n예시: 입력("이름: ")',
    insertText: '입력(${1:"프롬프트"})',
  },
  {
    label: "오류내기",
    detail: "오류 내기",
    documentation: '오류를 내고 멈춥니다. 시도/실패로 잡을 수 있습니다.\n\n예시: 오류내기("잔액이 부족합니다")',
    insertText: '오류내기(${1:"문장"})',
  },

  {
    label: "길이",
    detail: "길이 반환",
    documentation: '문자열/배열/사전의 길이를 반환합니다.\n\n예시: 길이("abc") → 3',
    insertText: "길이(${1:값})",
  },
  {
    label: "타입",
    detail: "타입 문자열 반환",
    documentation: '값의 타입을 문자열로 반환합니다.\n\n예시: 타입(42) → "정수"',
    insertText: "타입(${1:값})",
  },
  {
    label: "정수변환",
    detail: "정수로 변환",
    documentation: '값을 정수로 변환합니다.\n\n예시: 정수변환("42") → 42',
    insertText: "정수변환(${1:값})",
  },
  {
    label: "실수변환",
    detail: "실수로 변환",
    documentation: '값을 실수로 변환합니다.\n\n예시: 실수변환("3.14") → 3.14',
    insertText: "실수변환(${1:값})",
  },
  {
    label: "문자변환",
    detail: "문자열로 변환",
    documentation: '값을 문자열로 변환합니다.\n\n예시: 문자변환(42) → "42"',
    insertText: "문자변환(${1:값})",
  },

  {
    label: "추가",
    detail: "배열에 원소 추가",
    documentation: "배열에 원소를 추가합니다.\n\n예시: 추가(목록, 4)",
    insertText: "추가(${1:배열}, ${2:값})",
  },
  {
    label: "키목록",
    detail: "사전의 키 배열",
    documentation: "사전의 모든 키를 배열로 반환합니다.\n\n예시: 키목록(정보)",
    insertText: "키목록(${1:사전})",
  },
  {
    label: "포함",
    detail: "포함 여부 확인",
    documentation: '컬렉션에 값이 포함되어 있는지 확인합니다.\n\n예시: 포함("hello", "ell") → 참',
    insertText: "포함(${1:컬렉션}, ${2:값})",
  },
  {
    label: "설정",
    detail: "사전에 값 설정",
    documentation: '사전에 키-값 쌍을 설정합니다.\n\n예시: 설정(정보, "키", "값")',
    insertText: "설정(${1:사전}, ${2:키}, ${3:값})",
  },
  {
    label: "삭제",
    detail: "원소 삭제",
    documentation: "배열/사전에서 원소를 삭제합니다.\n\n예시: 삭제(목록, 0)",
    insertText: "삭제(${1:컬렉션}, ${2:키})",
  },
  {
    label: "찾기",
    detail: "인덱스 반환",
    documentation: "배열에서 값의 인덱스를 반환합니다.\n\n예시: 찾기([10,20], 20) → 1",
    insertText: "찾기(${1:배열}, ${2:값})",
  },
  {
    label: "조각",
    detail: "부분 배열/문자열",
    documentation: "배열/문자열의 일부를 잘라냅니다.\n\n예시: 조각([1,2,3,4], 1, 3) → [2,3]",
    insertText: "조각(${1:배열}, ${2:시작}, ${3:끝})",
  },
  {
    label: "정렬",
    detail: "배열 정렬",
    documentation: "배열을 오름차순으로 정렬합니다.\n\n예시: 정렬([3,1,2]) → [1,2,3]",
    insertText: "정렬(${1:배열})",
  },
  {
    label: "뒤집기",
    detail: "순서 뒤집기",
    documentation: "배열/문자열의 순서를 뒤집습니다.\n\n예시: 뒤집기([1,2,3]) → [3,2,1]",
    insertText: "뒤집기(${1:배열})",
  },

  {
    label: "분리",
    detail: "문자열 분리",
    documentation: '문자열을 구분자로 분리합니다.\n\n예시: 분리("a,b", ",") → ["a", "b"]',
    insertText: "분리(${1:문자열}, ${2:구분자})",
  },
  {
    label: "대문자",
    detail: "대문자 변환",
    documentation: '문자열을 대문자로 변환합니다.\n\n예시: 대문자("hello") → "HELLO"',
    insertText: "대문자(${1:문자열})",
  },
  {
    label: "소문자",
    detail: "소문자 변환",
    documentation: '문자열을 소문자로 변환합니다.\n\n예시: 소문자("HELLO") → "hello"',
    insertText: "소문자(${1:문자열})",
  },
  {
    label: "치환",
    detail: "문자열 치환",
    documentation: '문자열에서 대상을 교체합니다.\n\n예시: 치환("hello", "l", "r") → "herro"',
    insertText: "치환(${1:원본}, ${2:대상}, ${3:교체})",
  },
  {
    label: "자르기",
    detail: "양쪽 공백 제거",
    documentation: '문자열의 양쪽 공백을 제거합니다.\n\n예시: 자르기("  hi  ") → "hi"',
    insertText: "자르기(${1:문자열})",
  },

  {
    label: "파일존재",
    detail: "파일 존재 여부",
    documentation: '파일이 있으면 참을 반환합니다. 웹에서는 메모리 파일만 확인합니다.\n\n예시: 파일존재("메모.txt")',
    insertText: '파일존재(${1:"경로"})',
  },
  {
    label: "파일읽기",
    detail: "파일 읽기",
    documentation: '파일의 내용을 읽어 반환합니다.\n\n예시: 파일읽기("data.txt")',
    insertText: '파일읽기(${1:"경로"})',
  },
  {
    label: "파일쓰기",
    detail: "파일 쓰기",
    documentation: '파일에 내용을 씁니다.\n\n예시: 파일쓰기("out.txt", "내용")',
    insertText: '파일쓰기(${1:"경로"}, ${2:내용})',
  },

  {
    label: "절대값",
    detail: "절대값",
    documentation: "숫자의 절대값을 반환합니다.\n\n예시: 절대값(-42) → 42",
    insertText: "절대값(${1:숫자})",
  },
  {
    label: "제곱근",
    detail: "제곱근",
    documentation: "실수의 제곱근을 반환합니다.\n\n예시: 제곱근(16.0) → 4.0",
    insertText: "제곱근(${1:실수})",
  },
  {
    label: "합계",
    detail: "배열의 합",
    documentation: "숫자 배열의 합을 반환합니다.\n\n예시: 합계([1, 2, 3]) → 6",
    insertText: "합계(${1:배열})",
  },
  {
    label: "최대",
    detail: "큰 값 반환",
    documentation: "두 값 중 큰 값을 반환합니다.\n\n예시: 최대(10, 20) → 20",
    insertText: "최대(${1:a}, ${2:b})",
  },
  {
    label: "최소",
    detail: "작은 값 반환",
    documentation: "두 값 중 작은 값을 반환합니다.\n\n예시: 최소(10, 20) → 10",
    insertText: "최소(${1:a}, ${2:b})",
  },
  {
    label: "난수",
    detail: "난수 생성",
    documentation: "범위 내 난수를 생성합니다.\n\n예시: 난수(1, 100)",
    insertText: "난수(${1:최소}, ${2:최대})",
  },
  {
    label: "현재시각",
    detail: "지금 날짜와 시각",
    documentation:
      '지금 날짜와 시각을 사전으로 돌려줍니다. 키는 년, 월, 일, 요일, 시, 분, 초입니다.\n\n예시: 현재시각()["요일"] → "수요일"',
    insertText: "현재시각()",
  },

  {
    label: "매핑",
    detail: "배열 변환 (map)",
    documentation: "배열의 각 원소에 함수를 적용합니다.\n\n예시: 매핑([1,2,3], 두배) → [2,4,6]",
    insertText: "매핑(${1:배열}, ${2:함수})",
  },
  {
    label: "걸러내기",
    detail: "배열 필터 (filter)",
    documentation: "조건에 맞는 원소만 걸러냅니다.\n\n예시: 걸러내기([1,-2,3], 양수) → [1,3]",
    insertText: "걸러내기(${1:배열}, ${2:함수})",
  },
  {
    label: "줄이기",
    detail: "배열 축약 (reduce)",
    documentation: "배열을 하나의 값으로 축약합니다.\n\n예시: 줄이기([1,2,3], 합, 0) → 6",
    insertText: "줄이기(${1:배열}, ${2:함수}, ${3:초기값})",
  },

  {
    label: "사인",
    detail: "사인 함수 (sin)",
    documentation: "라디안 값의 사인을 반환합니다.\n\n예시: 사인(0.0) → 0.0",
    insertText: "사인(${1:라디안})",
  },
  {
    label: "코사인",
    detail: "코사인 함수 (cos)",
    documentation: "라디안 값의 코사인을 반환합니다.\n\n예시: 코사인(0.0) → 1.0",
    insertText: "코사인(${1:라디안})",
  },
  {
    label: "탄젠트",
    detail: "탄젠트 함수 (tan)",
    documentation: "라디안 값의 탄젠트를 반환합니다.\n\n예시: 탄젠트(0.0) → 0.0",
    insertText: "탄젠트(${1:라디안})",
  },

  {
    label: "로그",
    detail: "상용로그 (log10)",
    documentation: "상용로그(밑 10)를 반환합니다.\n\n예시: 로그(100.0) → 2.0",
    insertText: "로그(${1:실수})",
  },
  {
    label: "자연로그",
    detail: "자연로그 (ln)",
    documentation: "자연로그(밑 e)를 반환합니다.\n\n예시: 자연로그(1.0) → 0.0",
    insertText: "자연로그(${1:실수})",
  },

  {
    label: "거듭제곱",
    detail: "거듭제곱 (pow)",
    documentation: "밑의 지수 거듭제곱을 반환합니다.\n\n예시: 거듭제곱(2.0, 10.0) → 1024.0",
    insertText: "거듭제곱(${1:밑}, ${2:지수})",
  },
  {
    label: "파이",
    detail: "원주율 상수 (π)",
    documentation: "원주율 π 값을 반환합니다 (3.14159...).\n\n예시: 파이() → 3.14159...",
    insertText: "파이()",
  },
  {
    label: "자연상수",
    detail: "자연상수 (e)",
    documentation: "자연상수 e 값을 반환합니다 (2.71828...).\n\n예시: 자연상수() → 2.71828...",
    insertText: "자연상수()",
  },
  {
    label: "자연수e",
    detail: "자연상수의 옛 이름",
    documentation: "자연상수()와 같습니다.\n\n예시: 자연수e() → 2.71828...",
    insertText: "자연수e()",
  },

  {
    label: "반올림",
    detail: "반올림 (round)",
    documentation: "실수를 반올림합니다.\n\n예시: 반올림(3.7) → 4",
    insertText: "반올림(${1:숫자})",
  },
  {
    label: "올림",
    detail: "올림 (ceil)",
    documentation: "실수를 올림합니다.\n\n예시: 올림(3.2) → 4",
    insertText: "올림(${1:숫자})",
  },
  {
    label: "내림",
    detail: "내림 (floor)",
    documentation: "실수를 내림합니다.\n\n예시: 내림(3.9) → 3",
    insertText: "내림(${1:숫자})",
  },
  {
    label: "시작확인",
    detail: "앞부분 확인",
    documentation: '문자열이 주어진 글자로 시작하는지 확인합니다.\n\n예시: 시작확인("홍길동", "홍") → 참',
    insertText: "시작확인(${1:문자열}, ${2:앞부분})",
  },
  {
    label: "끝확인",
    detail: "끝부분 확인",
    documentation: '문자열이 주어진 글자로 끝나는지 확인합니다.\n\n예시: 끝확인("인사.hik", ".hik") → 참',
    insertText: "끝확인(${1:문자열}, ${2:끝부분})",
  },
  {
    label: "채우기",
    detail: "뒤를 채워 길이 맞추기",
    documentation: '문자열이 정한 길이가 될 때까지 뒤를 채웁니다.\n\n예시: 채우기("사과", 5, ".") → "사과..."',
    insertText: '채우기(${1:문자열}, ${2:길이}, ${3:" "})',
  },
  {
    label: "앞채우기",
    detail: "앞을 채워 길이 맞추기",
    documentation: '문자열이 정한 길이가 될 때까지 앞을 채웁니다.\n\n예시: 앞채우기("7", 3, "0") → "007"',
    insertText: '앞채우기(${1:문자열}, ${2:길이}, ${3:"0"})',
  },
  {
    label: "부분문자",
    detail: "문자열 일부",
    documentation: '시작 위치부터 끝 위치 앞까지의 글자를 돌려줍니다.\n\n예시: 부분문자("안녕하세요", 0, 2) → "안녕"',
    insertText: "부분문자(${1:문자열}, ${2:시작}, ${3:끝})",
  },
  {
    label: "JSON_파싱",
    detail: "JSON 읽기",
    documentation: 'JSON 문자열을 사전이나 배열 같은 값으로 바꿉니다.\n\n예시: JSON_파싱("[1, 2]") → [1, 2]',
    insertText: "JSON_파싱(${1:문자열})",
  },
  {
    label: "JSON_직렬화",
    detail: "JSON 쓰기",
    documentation: '값을 JSON 문자열로 바꿉니다.\n\n예시: JSON_직렬화([1, 2]) → "[1,2]"',
    insertText: "JSON_직렬화(${1:값})",
  },
  {
    label: "합치기",
    detail: "배열을 문자열로",
    documentation: '원소 사이에 구분자를 넣어 문자열로 이어 붙입니다.\n\n예시: 합치기(["가", "나"], "-") → "가-나"',
    insertText: '합치기(${1:배열}, ${2:", "})',
  },
  {
    label: "범위",
    detail: "정수 배열 만들기",
    documentation: "시작부터 끝 앞까지의 정수 배열을 만듭니다.\n\n예시: 범위(0, 3) → [0, 1, 2]",
    insertText: "범위(${1:0}, ${2:끝})",
  },
  {
    label: "값목록",
    detail: "사전 값 목록",
    documentation: '사전의 모든 값을 배열로 돌려줍니다.\n\n예시: 값목록({"가": 1}) → [1]',
    insertText: "값목록(${1:사전})",
  },
  {
    label: "되풀이",
    detail: "문자열 되풀이",
    documentation: '문자열을 정한 횟수만큼 이어 붙입니다.\n\n예시: 되풀이("가", 3) → "가가가"',
    insertText: "되풀이(${1:문자열}, ${2:횟수})",
  },
];

// 문장 끝에서 활용하는 내장 함수: 출력한다, 추가하고, 걸러낸 결과
export const CONJUGATED_BUILTINS: readonly string[] = [
  ...["출력", "추가", "정렬", "매핑", "분리", "치환", "삭제", "설정", "반올림", "올림", "내림", "정수변환", "실수변환", "문자변환"]
    .flatMap((stem) => [`${stem}한다`, `${stem}하고`, `${stem}한`]),
  "합산한다", "합산하고", "합산한",
  "걸러낸다", "걸러내고", "걸러낸",
  "뒤집는다", "뒤집고", "뒤집은",
  "합친다", "합치고", "합친",
  "찾는다", "찾고", "찾은",
  "자른다", "자르고", "자른",
  "뽑는다", "뽑고", "뽑은",
  "늘어놓는다", "늘어놓고", "늘어놓은",
  "다듬는다", "다듬고", "다듬은",
  "되풀이한다", "되풀이하고", "되풀이한",
  "채운다", "채우고", "채운",
  "변환한다", "변환하고", "변환한",
  "접는다", "접고", "접은",
  "읽는다", "읽고", "읽은",
  "쓴다", "쓰고", "쓴",
  "실패한다", "실패하고", "실패한",
  "입력받는다", "입력받고", "입력받은",
];
