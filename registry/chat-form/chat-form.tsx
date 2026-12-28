"use client";

import { Badge, Button } from "@n-design-system/ui";
import { useEffect, useId, useRef } from "react";

import { AiWorkspaceExpandButton } from "@/components/ai-workspace-chat";
import { FormPageField, keysOf, type FieldDef } from "@/components/form-page-field";

import type { ChatForm } from "./use-chat-form";

type ChatFormFieldProps = {
  form: ChatForm;
  field: FieldDef;
};

/** アプリ画面とチャットの両方に出す欄。値も、印も、間違いも同じになる */
function SharedField({ form, field, onChange }: ChatFormFieldProps & { onChange: ChatForm["edit"] }) {
  return (
    <FormPageField field={field} values={form.values} errors={form.errors} onChange={onChange} badge={statusBadge(form, field)} />
  );
}

/** フォームの 1 項目。チャットが聞いている間は印を付け、チャットから入ると一瞬色を付ける */
export function ChatFormField({ form, field }: ChatFormFieldProps) {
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
      <SharedField form={form} field={field} onChange={form.edit} />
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

/** チャットの中に出す、いま聞いている項目の欄。アプリ画面と同じ部品で、入れた値はすぐ両方に出る */
export function ChatFormPrompt({ form, sectionTitle }: ChatFormPromptProps) {
  const { asking, canUndo } = form;
  const ref = useRef<HTMLDivElement>(null);
  const movesFocus = useRef(false);
  const formId = useId();

  // ここで答えると欄が入れ替わるので、次の欄にフォーカスを移す。間違いがあれば、その欄に移す
  useEffect(() => {
    if (!movesFocus.current) return;
    movesFocus.current = false;
    const inputs = "input:not([aria-hidden=true]), select, textarea, [role=radio], [role=checkbox]";
    const target = ref.current?.querySelector<HTMLElement>("[aria-invalid=true]") ?? ref.current?.querySelector<HTMLElement>(inputs);
    (target ?? ref.current?.querySelector("button"))?.focus({ preventScroll: true });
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
        <form
          key={asking.id}
          id={formId}
          noValidate
          className="@container"
          onSubmit={(event) => {
            event.preventDefault();
            act(form.answer)();
          }}
        >
          <SharedField form={form} field={asking} onChange={form.editInChat} />
        </form>
      )}
      <div className="flex flex-wrap items-center gap-1">
        {asking && (
          <Button type="submit" form={formId} size="sm" variant="outline">
            次へ
          </Button>
        )}
        {asking && (
          <Button variant="ghost" size="sm" onClick={act(form.skip)}>
            あとで
          </Button>
        )}
        {/* 列の多い表は、チャット欄の幅に収まらない */}
        {asking?.type === "grid" && <AiWorkspaceExpandButton />}
        {canUndo && (
          <Button variant="ghost" size="sm" onClick={act(form.undo)}>
            ひとつ前の答えを取り消す
          </Button>
        )}
      </div>
    </div>
  );
}
