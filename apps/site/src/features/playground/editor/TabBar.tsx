import { useAppDispatch, useAppSelector } from "../store/hooks";
import { tabFileName } from "../tab-files";
import { addTab, removeTab, switchTab, renameTab } from "../store/tabs";
import { Plus, X } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";

export function TabBar() {
  const dispatch = useAppDispatch();
  const tabs = useAppSelector((state) => state.tabs.tabs);
  const activeTabId = useAppSelector((state) => state.tabs.activeTabId);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const renamedTabRef = useRef<string | null>(null);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  const commitRename = useCallback(() => {
    if (editingId) {
      const trimmed = editValue.trim();
      if (trimmed) {
        dispatch(renameTab({ id: editingId, name: trimmed }));
      }
      setEditingId(null);
    }
  }, [editingId, editValue, dispatch]);

  /** 키보드로 이름 바꾸기를 끝내면 초점을 그 탭으로 돌려준다. */
  const focusRenamedTab = (button: HTMLButtonElement | null, id: string) => {
    if (!button || renamedTabRef.current !== id) return;
    renamedTabRef.current = null;
    button.focus();
  };

  const startRename = (id: string, name: string) => {
    setEditingId(id);
    setEditValue(name);
  };

  return (
    <div className="flex items-center overflow-x-auto px-3 pt-3">
      <div role="tablist" aria-label="코드 탭" className="flex shrink-0 gap-1">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          return (
            <div
              key={tab.id}
              role="presentation"
              className={`group flex shrink-0 items-center rounded-full text-sm font-medium select-none ${
                isActive
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {editingId === tab.id ? (
                <input
                  ref={inputRef}
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onBlur={commitRename}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== "Escape") return;
                    renamedTabRef.current = tab.id;
                    if (e.key === "Enter") commitRename();
                    else setEditingId(null);
                  }}
                  aria-label="탭 이름"
                  className="mx-3 my-1.5 w-20 border-b border-primary bg-transparent text-sm outline-hidden pointer-coarse:text-base"
                />
              ) : (
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className="max-w-[140px] truncate rounded-full px-4 py-1.5"
                  title={`두 번 누르거나 F2로 이름 바꾸기 · 다른 탭에서 가져오기 "${tabFileName(tab)}"`}
                  onClick={() => dispatch(switchTab(tab.id))}
                  onDoubleClick={() => startRename(tab.id, tab.name)}
                  onKeyDown={(e) => {
                    if (e.key === "F2") startRename(tab.id, tab.name);
                  }}
                  ref={(button) => focusRenamedTab(button, tab.id)}
                  aria-keyshortcuts="F2"
                >
                  {tab.name}
                </button>
              )}
              {tabs.length > 1 && (
                <button
                  type="button"
                  onClick={() => dispatch(removeTab(tab.id))}
                  className="mr-2 rounded-sm p-0.5 opacity-60 transition-opacity hover:bg-muted-foreground/20 hover:opacity-100 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100"
                  title="탭 닫기"
                  aria-label={`${tab.name} 탭 닫기`}
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>
          );
        })}
      </div>
      <button
        onClick={() => dispatch(addTab())}
        className="flex items-center justify-center shrink-0 rounded-full p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
        title="새 탭 추가"
        aria-label="새 탭 추가"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
