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
  sunken: "#efede6",
  text: "#0b0b0c",
  soft: "#5f5e57",
  ink: "#4a6212",
  danger: "#b93420",
  string: "#9a4a12",
  number: "#2c5aa0",
  function: "#0d6b5e",
  comment: "#6b6a62",
};

export const darkPalette: CodePalette = {
  dark: true,
  paper: "#131314",
  sunken: "#1c1c1d",
  text: "#f3f1ea",
  soft: "#98978e",
  ink: "#c4e46e",
  danger: "#ff8f7d",
  string: "#e8b88a",
  number: "#a9c7ff",
  function: "#8fd3c4",
  comment: "#8a8980",
};
