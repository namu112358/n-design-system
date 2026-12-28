import {
  Bubble,
  BubbleContent,
  Button,
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@n-design-system/ui";
import { ArrowUpIcon, PanelLeftIcon, PanelRightIcon } from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";

export type AiChatMessage = { id: string; role: "user" | "assistant"; text: string };

type AiWorkspaceChatProps = {
  open: boolean;
  title: string;
  messages: AiChatMessage[];
  isResponding: boolean;
  onSend: (text: string) => void;
  side: "left" | "right";
  onToggleSide: () => void;
  className?: string;
};

export function AiWorkspaceChat({
  open,
  title,
  messages,
  isResponding,
  onSend,
  side,
  onToggleSide,
  className = "",
}: AiWorkspaceChatProps) {
  const sideLabel = side === "left" ? "チャットを右に移す" : "チャットを左に移す";
  const SideIcon = side === "left" ? PanelRightIcon : PanelLeftIcon;

  return (
    <section aria-label="AI チャット" className={`min-w-0 flex-col ${open ? "flex" : "hidden"} ${className}`}>
      <div className="flex h-11 shrink-0 items-center gap-2 px-4">
        <h2 className="min-w-0 flex-1 truncate text-sm font-medium">{title}</h2>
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
      <ChatLog open={open} messages={messages} isResponding={isResponding} />
      <ChatComposer isResponding={isResponding} onSend={onSend} />
    </section>
  );
}

function ChatLog({ open, messages, isResponding }: Pick<AiWorkspaceChatProps, "open" | "messages" | "isResponding">) {
  const logRef = useRef<HTMLDivElement>(null);

  // 閉じている間はスクロールできないので、開いたときにも末尾へ移す
  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTop = log.scrollHeight;
  }, [open, messages, isResponding]);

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
      {messages.map((message) => (
        <Bubble
          key={message.id}
          variant={message.role === "user" ? "secondary" : "ghost"}
          align={message.role === "user" ? "end" : "start"}
        >
          <BubbleContent className="whitespace-pre-wrap">{message.text}</BubbleContent>
        </Bubble>
      ))}
      {isResponding && <p className="text-muted-foreground animate-pulse text-sm">考えています…</p>}
    </div>
  );
}

function isSendKey(event: KeyboardEvent) {
  if (event.key !== "Enter" || event.shiftKey) return false;
  // 日本語の変換を確定する Enter では送らない。Safari は確定時に isComposing が false になるので keyCode も見る
  return !event.nativeEvent.isComposing && event.keyCode !== 229;
}

function ChatComposer({ isResponding, onSend }: Pick<AiWorkspaceChatProps, "isResponding" | "onSend">) {
  const [draft, setDraft] = useState("");
  const canSend = draft.trim() !== "" && !isResponding;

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
    </form>
  );
}
