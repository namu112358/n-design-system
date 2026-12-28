"use client";

import { Badge, Button, Field, FieldDescription, FieldError, FieldLabel } from "@n-design-system/ui";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { FieldInput, FormPageField, isEmpty, keysOf, type FieldDef, type FormValues } from "@/components/form-page-field";

import type { ChatForm } from "./use-chat-form";

type ChatFormFieldProps = {
  form: ChatForm;
  field: FieldDef;
  errors: Record<string, string | undefined>;
};

/** フォームの 1 項目。チャットが聞いている間は印を付け、チャットから入ると一瞬色を付ける */
export function ChatFormField({ form, field, errors }: ChatFormFieldProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isAsking = form.asking?.id === field.id;
  const revealCount = form.reveal.fieldId === field.id ? form.reveal.count : 0;
  const isFilled = form.filled.fieldIds.includes(field.id);

  useEffect(() => {
    const element = ref.current;
    // フォームで入力している人の画面は動かさない
    if (!revealCount || !element || element.closest("form")?.contains(document.activeElement)) return;
    const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollIntoView({ block: "center", behavior: isReduced ? "auto" : "smooth" });
  }, [revealCount]);

  return (
    <div
      ref={ref}
      data-asking={isAsking}
      className="data-[asking=true]:border-primary relative isolate -mr-3 -my-2 -ml-[15px] rounded-r-lg border-l-3 border-transparent px-3 py-2"
      onBlur={(event) => {
        const next = event.relatedTarget;
        // 表の中で欄を移っている間は、入力の途中とみなす
        if (event.currentTarget.contains(next)) return;
        form.settle(!!next && !event.currentTarget.closest("form")?.contains(next));
      }}
    >
      {isFilled && (
        <span
          key={form.filled.count}
          aria-hidden
          className="bg-primary/15 animate-out fade-out fill-mode-forwards pointer-events-none absolute inset-0 -z-10 rounded-r-lg duration-1500 motion-reduce:hidden"
        />
      )}
      <FormPageField field={field} values={form.values} errors={errors} onChange={form.edit} badge={statusBadge(form, field)} />
    </div>
  );
}

function statusBadge(form: ChatForm, field: FieldDef) {
  if (form.asking?.id === field.id) return <Badge>質問中</Badge>;
  if (form.skipped.includes(field.id)) return <Badge variant="outline">あとで</Badge>;
  const source = keysOf(field).map((key) => form.sources[key]).find(Boolean);
  if (source) return <Badge variant="outline">{source}から</Badge>;
}

type ChatFormPromptProps = {
  form: ChatForm;
  /** 答えが入る節の名前 */
  sectionTitle?: string;
};

/** チャットの中に出す、いま聞いている項目の入力欄。フォームと同じ欄を使う */
export function ChatFormPrompt({ form, sectionTitle }: ChatFormPromptProps) {
  const { asking, canUndo } = form;
  const ref = useRef<HTMLDivElement>(null);
  const movesFocus = useRef(false);
  const formId = useId();
  // 選ぶ項目は、押すだけで入る
  const hasSubmit = asking && !isChoice(asking);

  // ここで答えると入力欄が入れ替わるので、次の欄にフォーカスを移す
  useEffect(() => {
    if (!movesFocus.current) return;
    movesFocus.current = false;
    ref.current?.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true });
  });

  const act = (action: () => void) => () => {
    movesFocus.current = true;
    action();
  };

  if (!asking && !canUndo) return null;
  return (
    <div ref={ref} role="group" aria-label="質問への答え" className={`flex flex-col gap-3 ${asking ? "rounded-lg border p-3" : ""}`}>
      {asking && sectionTitle && (
        <p className="text-muted-foreground text-xs">アプリ画面の「{sectionTitle}」に入ります</p>
      )}
      {asking && (
        <PromptField
          key={asking.id}
          id={formId}
          form={form}
          field={asking}
          onAnswer={(values) => act(() => form.answer(values))()}
        />
      )}
      <div className="flex flex-wrap items-center gap-1">
        {hasSubmit && (
          <Button type="submit" form={formId} size="sm" variant="outline">
            入れる
          </Button>
        )}
        {asking && (
          <Button variant="ghost" size="sm" onClick={act(form.skip)}>
            あとで
          </Button>
        )}
        {canUndo && (
          <Button variant="ghost" size="sm" onClick={act(form.undo)}>
            ひとつ前の答えを取り消す
          </Button>
        )}
      </div>
    </div>
  );
}

const isChoice = (field: FieldDef) => field.type === "select" || field.type === "radio";

type PromptFieldProps = { id: string; form: ChatForm; field: FieldDef; onAnswer: (values: FormValues) => void };

function PromptField({ id, form, field, onAnswer }: PromptFieldProps) {
  const keys = keysOf(field);
  const [changes, setChanges] = useState<FormValues>({});
  // 表の一部をアプリ画面で入れたら、ここにも出す
  const draft: FormValues = Object.fromEntries(keys.map((key) => [key, key in changes ? changes[key] : form.values[key]]));
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});

  if (field.type === "select" || field.type === "radio") {
    return (
      <div role="group" aria-label={field.label} className="flex flex-col gap-2">
        <p className="text-sm font-medium">{field.label}</p>
        <div className="flex flex-wrap gap-2">
          {field.options.map((option) => (
            <Button key={option.value} variant="outline" size="sm" onClick={() => onAnswer({ [field.id]: option.value })}>
              {option.label}
            </Button>
          ))}
        </div>
      </div>
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const checked = form.check?.({ ...form.values, ...draft }) ?? {};
    const found = keys
      .map((key) => [key, isEmpty(draft[key]) ? "入力するか、「あとで」を選んでください。" : checked[key]] as const)
      .filter(([, error]) => error);
    setErrors(Object.fromEntries(found));
    if (found.length === 0) onAnswer(draft);
  }

  const change = (key: string, value: FormValues[string]) => {
    setChanges((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  };

  return (
    <form id={id} noValidate onSubmit={submit} className="flex flex-col gap-3">
      {field.type === "grid" ? (
        <FormPageField field={field} values={draft} errors={errors} onChange={change} />
      ) : (
        <Field invalid={!!errors[field.id]}>
          {field.type === "checkboxes" ? (
            <FieldLabel nativeLabel={false} render={<div />}>
              {field.label}
            </FieldLabel>
          ) : (
            <FieldLabel>{field.label}</FieldLabel>
          )}
          <FieldInput field={field} value={draft[field.id] ?? null} onChange={(value) => change(field.id, value)} />
          {field.hint && <FieldDescription>{field.hint}</FieldDescription>}
          <FieldError>{errors[field.id]}</FieldError>
        </Field>
      )}
    </form>
  );
}
