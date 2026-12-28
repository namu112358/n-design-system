"use client";

import { Button, Notice } from "@n-design-system/ui";
import type { ReactNode } from "react";

type ListPageProps = {
  /** 画面の見出し。サイドバー付きの枠など、外側に見出しがあるときは省く */
  title?: string;
  /** 見出しの右に置く「追加」などのボタン */
  action?: ReactNode;
  /** 操作の結果の知らせ */
  notice?: { tone: "success" | "error"; text: string } | null;
  status: "loading" | "error" | "ready";
  /** 読み込めなかったときに「読み込み直す」で呼ぶ */
  onRetry: () => void;
  isEmpty: boolean;
  /** 0 件のときに表の代わりに出す文 */
  emptyText: string;
  /** 表 */
  children: ReactNode;
};

/** 一覧の画面。main は含まないので、枠がないときは <main> で囲む */
export function ListPage({
  title,
  action,
  notice,
  status,
  onRetry,
  isEmpty,
  emptyText,
  children,
}: ListPageProps) {
  return (
    <div className="flex max-w-5xl flex-col gap-4 p-6">
      <div className="flex min-h-8 flex-wrap items-center justify-between gap-3">
        {title && <h1 className="text-xl font-semibold">{title}</h1>}
        {action && <div className="ml-auto">{action}</div>}
      </div>
      <Notice tone={notice?.tone}>{notice?.text}</Notice>
      <ListContent {...{ status, onRetry, isEmpty, emptyText, children }} />
    </div>
  );
}

type ListContentProps = Pick<ListPageProps, "status" | "onRetry" | "isEmpty" | "emptyText" | "children">;

function ListContent({ status, onRetry, isEmpty, emptyText, children }: ListContentProps) {
  if (status === "loading") {
    return (
      <p role="status" className="text-muted-foreground py-12 text-center text-sm">
        読み込んでいます…
      </p>
    );
  }
  // 0 件と見分けがつくように、失敗したことを伝える
  if (status === "error") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-12">
        <Notice tone="error">一覧を読み込めませんでした。</Notice>
        <Button variant="outline" onClick={onRetry}>
          読み込み直す
        </Button>
      </div>
    );
  }
  if (isEmpty) {
    return (
      <p className="text-muted-foreground rounded-lg border border-dashed p-12 text-center text-sm">
        {emptyText}
      </p>
    );
  }
  return children;
}
