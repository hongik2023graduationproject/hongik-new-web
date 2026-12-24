// Monaco와 Expressive Code는 CSS 변수를 읽지 못해 styles/tokens.css의 값을 옮겨 적는다. 둘이 같은지는 테스트가 본다.
export interface CodePalette {
  dark: boolean;
  paper: string;
  sunken: string;
  text: string;
  soft: string;
  ink: string;
  danger: string;
  string: string;
  number: string;
  function: string;
  comment: string;
}

export const lightPalette: CodePalette = {
  dark: false,
  paper: "#ffffff",
  sunken: "#f3f4f8",
  text: "#0e1016",
  soft: "#5a6072",
  ink: "#2b44ff",
  danger: "#d42a4a",
  string: "#b8246a",
  number: "#a34700",
  function: "#0a717d",
  comment: "#676e80",
};

export const darkPalette: CodePalette = {
  dark: true,
  paper: "#14161d",
  sunken: "#1d2029",
  text: "#f1f2f6",
  soft: "#a4aaba",
  ink: "#96a7ff",
  danger: "#ff8a9b",
  string: "#ff9cc4",
  number: "#ffc37d",
  function: "#72dcd4",
  comment: "#8f96a8",
};
