"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  Badge,
  Button,
  Notice,
  Progress,
} from "@n-design-system/ui";
import { CircleCheckIcon, CircleIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type FocusEvent, type ReactNode } from "react";

export type NextStep = {
  id: string;
  title: string;
  /** なぜするのか、何ができるようになるのか */
  description: string;
  isDone: boolean;
  /** しなくてもよいもの。済みの数に入れず、残っていても「すべて済んだ」とみなす */
  isOptional?: boolean;
  /** 見出しの右に出す期限などの短い文 */
  note?: string;
  /** 主なボタンと、詳しい説明へのリンク。操作できない人には省く */
  actions?: ReactNode;
  /** 右に出す飾りの絵。幅が狭いときは出さない */
  image?: ReactNode;
};

type NextStepsProps = {
  title: string;
  description?: string;
  /** 済みの数と棒を出す。終わりのある「はじめの準備」で使い、「次にやること」では省く */
  showProgress?: boolean;
  status?: "loading" | "error" | "ready";
  /** 読み込めなかったときに「読み込み直す」で呼ぶ */
  onRetry?: () => void;
  steps: NextStep[];
  /** すべて済んだとき、または 1 件もないときに出す文 */
  done: { title: string; description?: string; actions?: ReactNode };
};

/** ホームに置く、次にやることの案内。まだのものを上から 1 つ開いておき、済んだら次を開く */
export function NextSteps(props: NextStepsProps) {
  const { title, status = "ready", onRetry, steps, done } = props;
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} aria-busy={status === "loading"} className="@container flex max-w-4xl flex-col gap-5">
      <StepsHeader {...props} status={status} titleId={titleId} />
      {status === "loading" && (
        <p role="status" className="text-muted-foreground rounded-lg border p-12 text-center text-sm">
          読み込んでいます…
        </p>
      )}
      {/* 「すべて済んだ」と見分けがつくように、失敗したことを伝える */}
      {status === "error" && (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-12">
          <Notice tone="error">{title}を読み込めませんでした。</Notice>
          {onRetry && (
            <Button variant="outline" onClick={onRetry}>
              読み込み直す
            </Button>
          )}
        </div>
      )}
      {status === "ready" && <StepsBox steps={steps} done={done} />}
    </section>
  );
}

type StepsHeaderProps = Pick<NextStepsProps, "title" | "description" | "showProgress" | "status" | "steps"> & {
  titleId: string;
};

function StepsHeader({ title, description, showProgress, status, steps, titleId }: StepsHeaderProps) {
  const required = steps.filter(({ isOptional }) => !isOptional);
  const doneCount = required.filter(({ isDone }) => isDone).length;
  const remaining = required.length - doneCount;
  const showCount = status === "ready" && remaining > 0;

  return (
    <>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id={titleId} className="text-xl font-semibold">
            {title}
          </h2>
          {showCount && !showProgress && <p className="text-muted-foreground text-sm">残り {remaining} 件</p>}
        </div>
        {description && <p className="text-muted-foreground max-w-2xl text-sm">{description}</p>}
      </div>
      {showCount && showProgress && <StepsProgress done={doneCount} total={required.length} />}
    </>
  );
}

function StepsProgress({ done, total }: { done: number; total: number }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <p id={id} className="text-sm">
        {total} 個のうち <span className="font-semibold tabular-nums">{done}</span> 個が済み
      </p>
      <Progress aria-labelledby={id} value={done} max={total} />
    </div>
  );
}

/** 開いているものを持つ。次にやるものが変わったら、それを開く */
function useOpenSteps(nextId: string | undefined) {
  const [openIds, setOpenIds] = useState(nextId ? [nextId] : []);
  // すべて済んだら、一覧を畳んで場所を取らないようにする
  const [showSteps, setShowSteps] = useState(nextId !== undefined);
  const [previousNextId, setPreviousNextId] = useState(nextId);
  if (nextId !== previousNextId) {
    setPreviousNextId(nextId);
    setOpenIds(nextId ? [nextId] : []);
    if (nextId) setShowSteps(true);
  }

  const boxRef = useRef<HTMLDivElement>(null);
  const hasFocus = useRef(false);
  const focusedNextId = useRef(nextId);
  useEffect(() => {
    if (focusedNextId.current === nextId) return;
    focusedNextId.current = nextId;
    // 押したボタンは畳まれて消えるので、フォーカスを次の見出しか、済んだ知らせに移す
    // 案内の外の入力欄などにいるときは、奪わない
    const box = boxRef.current;
    const isOutside = document.activeElement !== document.body && !box?.contains(document.activeElement);
    if (hasFocus.current && !isOutside) box?.querySelector<HTMLElement>("[data-next]")?.focus();
    // 先に畳むと、押したボタンが消えてフォーカスを移せない
    if (nextId === undefined) setShowSteps(false);
  }, [nextId]);

  const boxProps = {
    ref: boxRef,
    onFocus: () => {
      hasFocus.current = true;
    },
    // 押したボタンごと一覧から外れたときは、フォーカスが中にあったままとみなす
    onBlur: (event: FocusEvent) => {
      if (event.target.isConnected) hasFocus.current = false;
    },
  };
  return { boxProps, openIds, setOpenIds, showSteps, setShowSteps };
}

function StepsBox({ steps, done }: Pick<NextStepsProps, "steps" | "done">) {
  const nextId = steps.find(({ isDone, isOptional }) => !isDone && !isOptional)?.id;
  const { boxProps, openIds, setOpenIds, showSteps, setShowSteps } = useOpenSteps(nextId);
  const hasSteps = steps.length > 0;

  return (
    <div {...boxProps} className="divide-y rounded-lg border">
      {nextId === undefined && (
        <DoneMessage {...done}>
          {hasSteps && (
            <Button variant="ghost" aria-expanded={showSteps} onClick={() => setShowSteps(!showSteps)}>
              {showSteps ? "一覧を畳む" : "一覧を見る"}
            </Button>
          )}
        </DoneMessage>
      )}
      {showSteps && hasSteps && (
        <Accordion value={openIds} onValueChange={setOpenIds}>
          {steps.map((step) => (
            <StepItem key={step.id} step={step} isNext={step.id === nextId} />
          ))}
        </Accordion>
      )}
    </div>
  );
}

function DoneMessage({ title, description, actions, children }: NextStepsProps["done"] & { children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 p-5">
      <div className="flex min-w-60 flex-1 gap-3">
        <CircleCheckIcon aria-hidden className="text-success mt-0.5 size-5 shrink-0" />
        <div className="flex flex-col gap-1">
          <p data-next tabIndex={-1} className="font-medium outline-none">
            {title}
          </p>
          {description && <p className="text-muted-foreground text-sm">{description}</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {children}
        {actions}
      </div>
    </div>
  );
}

function StepItem({ step, isNext }: { step: NextStep; isNext: boolean }) {
  const { id, title, description, isDone, isOptional, note, actions, image } = step;
  return (
    <AccordionItem value={id}>
      <AccordionTrigger data-next={isNext || undefined} className="items-center gap-3 p-5 text-base">
        {isDone ? (
          <CircleCheckIcon role="img" aria-label="済み" className="text-success size-5 shrink-0" />
        ) : (
          <CircleIcon role="img" aria-label="まだ" className="text-muted-foreground size-5 shrink-0" />
        )}
        <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
          {title}
          {isOptional && <Badge variant="outline">任意</Badge>}
          {note && !isDone && <Badge variant="secondary">{note}</Badge>}
        </span>
      </AccordionTrigger>
      <AccordionContent className="flex items-end justify-between gap-8 pr-5 pb-5 pl-13">
        <div className="max-w-lg">
          <p className="text-muted-foreground">{description}</p>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
        {image && (
          <div aria-hidden className="hidden shrink-0 @2xl:block">
            {image}
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
