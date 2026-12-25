import type { ReactNode } from "react";

interface HeaderFrameProps {
  /** 로고 옆 */
  start: ReactNode;
  children: ReactNode;
}

export function HeaderFrame({ start, children }: HeaderFrameProps) {
  return (
    <header className="flex min-h-[60px] items-center justify-between gap-2 px-3 py-3">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-4">
        <a href="/" className="flex shrink-0 items-center gap-2" title="홍익 소개로 가기">
          <img src="/logo.svg" alt="" width={28} height={28} />
          <span className="hidden text-lg font-semibold tracking-tight sm:inline">홍익</span>
        </a>
        <h1 className="sr-only">홍익 플레이그라운드</h1>
        {start}
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </header>
  );
}

/** 앱을 받기 전에 playground.astro가 먼저 그리는 머리글. 글꼴을 받느라 앱이 늦어지지 않게 시스템 글꼴로 적는다. */
export function LoadingHeader() {
  return (
    <div className="contents [font-family:system-ui,sans-serif]">
      <HeaderFrame start={<span data-loading className="text-sm text-muted-foreground">불러오는 중...</span>}>
        <DocsLink />
      </HeaderFrame>
    </div>
  );
}

export function DocsLink() {
  return (
    <a href="/docs/" className="px-2 text-sm font-medium text-muted-foreground hover:text-foreground">
      문서
    </a>
  );
}
