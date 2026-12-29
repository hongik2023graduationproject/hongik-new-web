import type { Monaco } from "@monaco-editor/react";
import type { editor } from "monaco-editor";

/** Esc를 누른 뒤의 Tab은 들여쓰지 않고 에디터 밖으로 초점을 옮긴다. 다른 키를 누르면 Tab이 다시 들여쓴다. */
export function leaveWithTabAfterEscape(editorInstance: editor.IStandaloneCodeEditor, monaco: Monaco): void {
  const { KeyCode } = monaco;
  const keepsLeaving = [KeyCode.Escape, KeyCode.Tab, KeyCode.Shift, KeyCode.Ctrl, KeyCode.Alt, KeyCode.Meta];
  const stay = () => editorInstance.updateOptions({ tabFocusMode: false });

  editorInstance.addAction({
    id: "hongik.leaveWithTab",
    label: "Tab으로 에디터에서 나가기",
    keybindings: [KeyCode.Escape],
    precondition: "editorTextFocus && !suggestWidgetVisible && !findWidgetVisible",
    run: () => {
      // Monaco는 Esc로 자동 완성 틀을 끝내고 고른 글과 여러 커서를 푼다. 이 동작이 Esc를 가로채므로 직접 한다.
      editorInstance.trigger("keyboard", "leaveSnippet", null);
      const position = editorInstance.getPosition();
      if (position) editorInstance.setPosition(position);
      editorInstance.updateOptions({ tabFocusMode: true });
    },
  });
  editorInstance.onKeyDown(({ keyCode }) => {
    if (!keepsLeaving.includes(keyCode)) stay();
  });
  editorInstance.onMouseDown(stay);
  editorInstance.onDidBlurEditorText(stay);
}
