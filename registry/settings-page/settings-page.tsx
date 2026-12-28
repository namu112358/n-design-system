"use client";

import { Button, Notice } from "@n-design-system/ui";
import { useId, type FormEvent, type ReactNode } from "react";

type SettingsPageProps = {
  /** 画面の見出し。サイドバー付きの枠など、外側に見出しがあるときは省く */
  title?: string;
  children: ReactNode;
};

/** 設定の画面。main は含まないので、枠がないときは <main> で囲む */
export function SettingsPage({ title, children }: SettingsPageProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-10 p-6">
      {title && <h1 className="text-xl font-semibold">{title}</h1>}
      {children}
    </div>
  );
}

type SettingsSectionProps = { title: string; description?: string; children: ReactNode };

export function SettingsSection({ title, description, children }: SettingsSectionProps) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className="flex flex-col gap-5">
      <div className="flex flex-col gap-1 border-b pb-3">
        <h2 id={titleId} className="font-medium">
          {title}
        </h2>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export type SaveResult = { tone: "success" | "error"; text: string };

type SettingsFormProps = {
  onSubmit: () => void;
  isSaving: boolean;
  /** 保存の結果。入力を変えたら null に戻す */
  result: SaveResult | null;
  children: ReactNode;
};

/** 節ごとに保存するフォーム。入力の検査はブラウザに任せず、onSubmit で行う */
export function SettingsForm({ onSubmit, isSaving, result, children }: SettingsFormProps) {
  function submit(event: FormEvent) {
    event.preventDefault();
    if (!isSaving) onSubmit();
  }

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      {children}
      <div className="flex flex-wrap items-center gap-3">
        {/* disabled にするとフォーカスが外れるので、aria-disabled を使う */}
        <Button type="submit" aria-disabled={isSaving} className="aria-disabled:opacity-50">
          {isSaving ? "保存しています…" : "保存する"}
        </Button>
        <Notice tone={result?.tone}>{result?.text}</Notice>
      </div>
    </form>
  );
}

type SettingsValuesProps = { items: { label: string; value: string | null }[] };

/** 変更できない人に見せる、項目名と値の一覧 */
export function SettingsValues({ items }: SettingsValuesProps) {
  return (
    <dl className="grid gap-x-6 gap-y-4 text-sm sm:grid-cols-[10rem_1fr] sm:gap-y-3">
      {items.map(({ label, value }) => (
        <div key={label} className="grid gap-1 sm:col-span-2 sm:grid-cols-subgrid">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className={`wrap-anywhere whitespace-pre-wrap ${value ? "" : "text-muted-foreground"}`}>
            {value || "未設定"}
          </dd>
        </div>
      ))}
    </dl>
  );
}
