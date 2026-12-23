import { useState } from "react";
import { useAppSelector } from "../store/hooks";

const COPIED_NOTICE_MS = 1500;

export function useOutputExport() {
  const outputLines = useAppSelector((state) => state.execution.outputLines);
  const [copied, setCopied] = useState(false);
  const output = () => outputLines.map((line) => line.text).join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(output());
    } catch {
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), COPIED_NOTICE_MS);
  };

  const download = () => saveTextFile(output(), `hongik-output-${fileTimestamp(new Date())}.txt`);

  return { copy, copied, download };
}

function saveTextFile(text: string, name: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function fileTimestamp(date: Date): string {
  return date.toISOString().slice(0, 19).replace(/:/g, "-");
}
