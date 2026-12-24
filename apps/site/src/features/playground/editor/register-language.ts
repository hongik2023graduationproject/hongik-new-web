import type { Monaco } from "@monaco-editor/react";
import { registerHongikCompletions } from "./hongik-completions";
import {
  HONGIK_LANGUAGE_ID,
  hongikDarkTheme,
  hongikLanguageConfig,
  hongikLightTheme,
  hongikTokensProvider,
} from "./hongik-language";

let registered = false;

/** Monaco는 페이지에 하나뿐이라, 에디터를 다시 띄워도 언어는 한 번만 등록한다. */
export function registerHongik(monaco: Monaco): void {
  if (registered) return;
  registered = true;

  monaco.languages.register({ id: HONGIK_LANGUAGE_ID });
  monaco.languages.setLanguageConfiguration(HONGIK_LANGUAGE_ID, hongikLanguageConfig);
  monaco.languages.setMonarchTokensProvider(HONGIK_LANGUAGE_ID, hongikTokensProvider);
  registerHongikCompletions(monaco, HONGIK_LANGUAGE_ID);
  // Mac의 Monaco는 Cmd+/만 받는다. 도움말에 적힌 Ctrl+/도 받게 한다.
  monaco.editor.addKeybindingRule({
    keybinding: monaco.KeyMod.WinCtrl | monaco.KeyCode.Slash,
    command: "editor.action.commentLine",
    when: "editorTextFocus",
  });
  monaco.editor.defineTheme("hongik-dark", hongikDarkTheme);
  monaco.editor.defineTheme("hongik-light", hongikLightTheme);
}
