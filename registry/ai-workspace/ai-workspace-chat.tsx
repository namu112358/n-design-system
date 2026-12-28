"use client";

import {
  Bubble,
  BubbleContent,
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@n-design-system/ui";
import { ArrowUpIcon, Maximize2Icon, Minimize2Icon, PanelLeftIcon, PanelRightIcon } from "lucide-react";
import { createContext, use, useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type AiChatMessage = {
  id: string;
  /** note は、アプリ画面で起きたことなどの短い知らせ */
  role: "user" | "assistant" | "note";
  text: string;
  /** AI が示す返答の候補。最後のメッセージのものだけをボタンで出し、押すとその文を送る */
  choices?: string[];
};

type ChatExpand = { expanded: boolean; onToggle: () => void };

const ChatExpandContext = createContext<ChatExpand | null>(null);

/** チャット欄を広げるボタン。会話の中に表などの大きな部品を出すときに、そのそばにも置ける。狭い画面では出ない */
export function AiWorkspaceExpandButton({ iconOnly = false }: { iconOnly?: boolean }) {
  const expand = use(ChatExpandContext);
  if (!expand) return null;
  const label = expand.expanded ? "元の幅に戻す" : "チャットを広げる";
  const Icon = expand.expanded ? Minimize2Icon : Maximize2Icon;
  return (
    <Button
      variant="ghost"
      size={iconOnly ? "icon-sm" : "sm"}
      className="hidden lg:inline-flex"
      aria-label={iconOnly ? label : undefined}
      title={iconOnly ? label : undefined}
      onClick={expand.onToggle}
    >
      <Icon />
      {!iconOnly && label}
    </Button>
  );
}

type AiWorkspaceChatProps = {
  open: boolean;
  title: string;
  messages: AiChatMessage[];
  isResponding: boolean;
  prompt?: ReactNode;
  onSend: (text: string) => void;
  unavailableReason?: string;
  inputNote?: string;
  side: "left" | "right";
  onToggleSide: () => void;
  expanded: boolean;
  onToggleExpanded: () => void;
  className?: string;
};

export function AiWorkspaceChat({
  open,
  title,
  messages,
  isResponding,
  prompt,
  onSend,
  unavailableReason,
  inputNote,
  side,
  onToggleSide,
  expanded,
  onToggleExpanded,
  className = "",
}: AiWorkspaceChatProps) {
  const sideLabel = side === "left" ? "チャットを右に移す" : "チャットを左に移す";
  const SideIcon = side === "left" ? PanelRightIcon : PanelLeftIcon;
  const canReply = !isResponding && !unavailableReason;
  const choices = (canReply && messages.at(-1)?.choices) || [];

  return (
    <ChatExpandContext value={{ expanded, onToggle: onToggleExpanded }}>
      <section aria-label="AI チャット" className={`min-w-0 flex-col ${open ? "flex" : "hidden"} ${className}`}>
        <div className="flex h-11 shrink-0 items-center gap-2 px-4">
          <h2 className="min-w-0 flex-1 truncate text-sm font-medium">{title}</h2>
          <AiWorkspaceExpandButton iconOnly />
          {/* 狭い画面では 1 列になり、左右の区別がない */}
          <Button
            variant="ghost"
            size="icon-sm"
            className="hidden lg:inline-flex"
            aria-label={sideLabel}
            title={sideLabel}
            onClick={onToggleSide}
          >
            <SideIcon />
          </Button>
        </div>
        <ChatLog open={open} expanded={expanded} messages={messages} isResponding={isResponding} prompt={prompt} />
        {choices.length > 0 && (
          <ul aria-label="返答の候補" className="flex shrink-0 flex-wrap gap-2 px-3 pt-2">
            {choices.map((choice) => (
              <li key={choice} className="max-w-full">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-auto max-w-full py-1 text-left wrap-anywhere whitespace-normal"
                  onClick={() => onSend(choice)}
                >
                  {choice}
                </Button>
              </li>
            ))}
          </ul>
        )}
        {unavailableReason && (
          <p role="alert" className="text-destructive shrink-0 px-4 pt-2 text-sm">
            {unavailableReason}
          </p>
        )}
        <ChatComposer canReply={canReply} onSend={onSend} note={inputNote} />
      </section>
    </ChatExpandContext>
  );
}

type ChatLogProps = Pick<AiWorkspaceChatProps, "open" | "expanded" | "messages" | "isResponding" | "prompt">;

function ChatLog({ open, expanded, messages, isResponding, prompt }: ChatLogProps) {
  const logRef = useRef<HTMLDivElement>(null);

  // 閉じている間はスクロールできないので、開いたときにも末尾へ移す。幅が変わると高さも変わるので、そのときも移す
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [open, expanded, messages, isResponding]);

  return (
    <div
      ref={logRef}
      role="log"
      aria-label="会話"
      tabIndex={0}
      className="flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-4 py-3"
    >
      {messages.length === 0 && (
        <p className="text-muted-foreground m-auto text-sm">何をお手伝いしましょうか?</p>
      )}
      {messages.map((message) =>
        message.role === "note" ? (
          <p key={message.id} className="text-muted-foreground border-l-2 pl-3 text-xs wrap-anywhere">
            {message.text}
          </p>
        ) : (
          <Bubble
            key={message.id}
            variant={message.role === "user" ? "secondary" : "ghost"}
            align={message.role === "user" ? "end" : "start"}
          >
            <BubbleContent className="whitespace-pre-wrap">{message.text}</BubbleContent>
          </Bubble>
        ),
      )}
      {isResponding && <p className="text-muted-foreground animate-pulse text-sm">考えています…</p>}
      {/* 会話ではないので、出るたびに中身を読み上げない */}
      {prompt && <div aria-live="off">{prompt}</div>}
    </div>
  );
}

function isSendKey(event: KeyboardEvent) {
  if (event.key !== "Enter" || event.shiftKey) return false;
  // 日本語の変換を確定する Enter では送らない。Safari は確定時に isComposing が false になるので keyCode も見る
  return !event.nativeEvent.isComposing && event.keyCode !== 229;
}

type ChatComposerProps = { canReply: boolean; onSend: (text: string) => void; note?: string };

function ChatComposer({ canReply, onSend, note }: ChatComposerProps) {
  const noteId = useId();
  const [draft, setDraft] = useState("");
  const canSend = draft.trim() !== "" && canReply;

  function send() {
    if (!canSend) return;
    onSend(draft.trim());
    setDraft("");
  }

  return (
    <form
      className="shrink-0 p-3"
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <InputGroup>
        <InputGroupTextarea
          aria-label="メッセージ"
          aria-describedby={note ? noteId : undefined}
          placeholder="メッセージを入力"
          className="max-h-40"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (!isSendKey(event)) return;
            event.preventDefault();
            send();
          }}
        />
        <InputGroupAddon align="block-end">
          {/* disabled にすると InputGroup が入力欄ごと無効の見た目にするので、aria-disabled を使う */}
          <InputGroupButton
            type="submit"
            variant="default"
            size="icon-sm"
            className="ml-auto aria-disabled:opacity-50"
            aria-label="送信"
            aria-disabled={!canSend}
          >
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {note && (
        <p id={noteId} className="text-muted-foreground mt-1.5 px-1 text-xs">
          {note}
        </p>
      )}
    </form>
  );
}
