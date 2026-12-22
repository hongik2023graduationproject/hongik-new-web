// Monaco와 Expressive Code는 CSS 변수를 읽지 못해 styles/tokens.css의 값을 옮겨 적는다. 둘이 같은지는 테스트가 본다.
export interface CodePalette {
  dark: boolean;
  paper: string;
  sunken: string;
  text: string;
  soft: string;
  ink: string;
  grid: string;
  string: string;
  number: string;
  function: string;
  comment: string;
}

export const lightPalette: CodePalette = {
  dark: false,
  paper: "#ffffff",
  sunken: "#f1f4fa",
  text: "#161b2c",
  soft: "#545d76",
  ink: "#2347c5",
  grid: "#c8434f",
  string: "#a63a2b",
  number: "#8a5a00",
  function: "#0f6f73",
  comment: "#6b748c",
};

export const darkPalette: CodePalette = {
  dark: true,
  paper: "#191d2a",
  sunken: "#2b3144",
  text: "#e6e9f4",
  soft: "#a0a8c0",
  ink: "#9db2ff",
  grid: "#f08a90",
  string: "#f2a48f",
  number: "#e8c06a",
  function: "#7fd0cf",
  comment: "#8a93ab",
};
