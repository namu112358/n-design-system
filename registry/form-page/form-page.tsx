"use client";

import {
  Badge,
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
  Notice,
  Progress,
} from "@n-design-system/ui";
import { CircleCheckIcon } from "lucide-react";
import { useEffect, useId, useRef, type FormEvent, type ReactNode } from "react";

export type FormPageSectionState = {
  id: string;
  title: string;
  /** 未入力の項目の数 */
  remaining: number;
  /** 直す所の数 */
  errorCount: number;
};

type FormPageProps = {
  /** 画面の見出し。サイドバー付きの枠など、外側に見出しがあるときは省く */
  title?: string;
  sections: FormPageSectionState[];
  /** 入力済みの項目の数と、すべての項目の数 */
  progress: { done: number; total: number };
  /** 見出しの下に置く、項目の絞り込みなど */
  toolbar?: ReactNode;
  children: ReactNode;
  /** まだ保存していない変更の数 */
  changeCount: number;
  isSaving: boolean;
  /** 保存の結果。入力を変えたら null に戻す */
  result: { tone: "success" | "error"; text: string } | null;
  /** 入力の検査はブラウザに任せず、ここで行う。直す所があれば、最初の欄にフォーカスが移る */
  onSubmit: (form: HTMLFormElement) => void;
};

/**
 * 項目の多い入力の画面。節の一覧と入力の進み具合を出し、保存のボタンはいつも下に見える。
 * main は含まないので、枠がないときは <main> で囲む
 */
export function FormPage(props: FormPageProps) {
  const { title, sections, progress, toolbar, children, changeCount, isSaving, result, onSubmit } = props;
  const formRef = useRef<HTMLFormElement>(null);
  const progressId = useId();
  const isDirty = changeCount > 0;

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      // 途中まで入れた日付は値が空のままで、変更に数えられないので、欄に聞く
      const inputs = formRef.current?.querySelectorAll("input") ?? [];
      if (isDirty || Array.from(inputs).some((input) => input.validity.badInput)) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isDirty]);

  useEffect(() => {
    if (result?.tone !== "error") return;
    const invalid = formRef.current?.querySelector<HTMLElement>("[aria-invalid=true]");
    // RadioGroup は、まとまりではなく中のボタンにフォーカスが当たる
    (invalid?.role === "radiogroup" ? invalid.querySelector<HTMLElement>("[role=radio][tabindex='0']") : invalid)?.focus();
  }, [result]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSaving) onSubmit(event.currentTarget);
  }

  return (
    <form ref={formRef} noValidate onSubmit={submit} className="@container flex min-h-full flex-1 flex-col">
      <div className="flex flex-1 flex-col gap-8 p-6">
        <div className="flex max-w-5xl flex-col gap-4">
          {title && <h1 className="text-xl font-semibold">{title}</h1>}
          <div className="flex flex-col gap-2">
            <p id={progressId} className="text-sm">
              {progress.total} 項目のうち <span className="font-semibold tabular-nums">{progress.done}</span> 項目を入力済み
            </p>
            <Progress aria-labelledby={progressId} value={progress.done} max={progress.total} />
          </div>
          {toolbar}
        </div>
        <div className="grid max-w-5xl items-start gap-10 @3xl:grid-cols-[12rem_minmax(0,1fr)]">
          <SectionNav sections={sections} />
          {/* 移った先の欄が、上のヘッダーと下の保存の帯に隠れないようにする */}
          <div className="flex min-w-0 flex-col gap-12 [&_:is(input,select,textarea,[role=radio],[role=checkbox])]:scroll-my-24">
            {children}
          </div>
        </div>
      </div>
      <div className="bg-background sticky bottom-0 z-10 flex items-center gap-4 border-t px-6 py-3">
        {/* disabled にするとフォーカスが外れるので、aria-disabled を使う */}
        <Button type="submit" aria-disabled={isSaving} className="aria-disabled:opacity-50">
          {isSaving ? "保存しています…" : "保存する"}
        </Button>
        <div className="flex min-w-0 flex-1 flex-wrap gap-x-4">
          <Notice tone={result?.tone}>{result?.text}</Notice>
          {/* 保存している間に変えた分は、保存の結果と一緒に出す */}
          {(!result || (isDirty && result.tone === "success")) && (
            <p className="text-muted-foreground text-sm">
              {isDirty ? `保存していない変更が ${changeCount} 件あります` : "未入力の項目が残っていても保存できます"}
            </p>
          )}
        </div>
      </div>
    </form>
  );
}

function SectionNav({ sections }: Pick<FormPageProps, "sections">) {
  return (
    <nav aria-label="入力する節" className="@3xl:sticky @3xl:top-16">
      <ul className="flex flex-col gap-1 text-sm">
        {sections.map(({ id, title, ...state }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              className="hover:bg-muted focus-visible:ring-ring/50 -mx-2 flex min-h-8 items-center justify-between gap-2 rounded-md px-2 py-1 outline-none focus-visible:ring-3"
            >
              {title}
              <SectionStatus {...state} />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function SectionStatus({ remaining, errorCount }: Pick<FormPageSectionState, "remaining" | "errorCount">) {
  if (errorCount > 0) return <span className="text-destructive shrink-0 text-xs">直す所 {errorCount}</span>;
  if (remaining > 0) return <span className="text-muted-foreground shrink-0 text-xs">残り {remaining}</span>;
  return <CircleCheckIcon role="img" aria-label="入力済み" className="text-success size-4 shrink-0" />;
}

type FormPageSectionProps = { id: string; title: string; description?: string; children: ReactNode };

export function FormPageSection({ id, title, description, children }: FormPageSectionProps) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-16 flex-col gap-4">
      <div className="flex flex-col gap-1 border-b pb-3">
        <h2 id={`${id}-title`} className="font-medium">
          {title}
        </h2>
        {description && <p className="text-muted-foreground text-sm">{description}</p>}
      </div>
      {children}
    </section>
  );
}

type FormPageItemProps = {
  label: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  isEmpty: boolean;
  /** 「未入力」「任意」の代わりに出す印 */
  badge?: ReactNode;
  /** RadioGroup など、欄が 2 つ以上あるとき */
  isGroup?: boolean;
  children: ReactNode;
};

/** 1 項目。幅があれば、項目名を左、入力欄を右に並べる */
export function FormPageItem({ label, hint, error, optional, isEmpty, badge, isGroup, children }: FormPageItemProps) {
  return (
    <Field
      invalid={!!error}
      className="grid items-start gap-x-6 gap-y-1 @xl:grid-cols-[12rem_minmax(0,1fr)]"
    >
      <div className="flex min-h-8 flex-wrap items-center gap-2">
        {isGroup ? (
          <FieldLabel nativeLabel={false} render={<div />}>
            {label}
          </FieldLabel>
        ) : (
          <FieldLabel>{label}</FieldLabel>
        )}
        {badge ?? (isEmpty && <Badge variant={optional ? "outline" : "secondary"}>{optional ? "任意" : "未入力"}</Badge>)}
      </div>
      <div className="flex min-w-0 flex-col gap-2">
        {children}
        {hint && <FieldDescription>{hint}</FieldDescription>}
        <FieldError>{error}</FieldError>
      </div>
    </Field>
  );
}
