"use client";

import { Button, SidebarInset, SidebarProvider, SidebarTrigger } from "@n-design-system/ui";
import { MessageSquareIcon } from "lucide-react";
import { useState, type CSSProperties, type ReactNode } from "react";

import { AiWorkspaceChat, type AiChatMessage } from "./ai-workspace-chat";
import { AiWorkspaceResizeHandle, DEFAULT_CHAT_WIDTH } from "./ai-workspace-resize-handle";
import { AiWorkspaceSidebar, type AiWorkspaceSidebarProps } from "./ai-workspace-sidebar";

type AiWorkspaceProps = AiWorkspaceSidebarProps & {
  /** ヘッダーに出す、いまの画面の名前 */
  title: string;
  chatTitle: string;
  messages: AiChatMessage[];
  /** AI の返答を待っている間は true */
  isResponding?: boolean;
  /** 会話の最後に出す、その場で答えるための入力欄など */
  chatPrompt?: ReactNode;
  onSend: (text: string) => void;
  /** AI を使えないときの理由。渡すと、理由を出して送信を止める */
  unavailableReason?: string;
  /** 入力欄の下に出す注意書き */
  inputNote?: string;
  /** 最初にチャット欄を開いておくか。開閉を覚えておきたいときは、アプリで保存した値を渡す */
  defaultChatOpen?: boolean;
  onChatOpenChange?: (open: boolean) => void;
  /** 最初にチャット欄を置く側。選んだ側を覚えておきたいときは、アプリで保存した値を渡す */
  defaultChatSide?: "left" | "right";
  onChatSideChange?: (side: "left" | "right") => void;
  /** 最初のチャット欄の幅(px)。変えた幅を覚えておきたいときは、アプリで保存した値を渡す */
  defaultChatWidth?: number;
  onChatWidthChange?: (width: number) => void;
  /** チャット欄を広げた、または元の幅に戻した */
  onChatExpandedChange?: (expanded: boolean) => void;
  /** アプリ画面 */
  children: ReactNode;
};

export function AiWorkspace({
  title,
  chatTitle,
  messages,
  isResponding = false,
  chatPrompt,
  onSend,
  unavailableReason,
  inputNote,
  defaultChatOpen = true,
  onChatOpenChange,
  defaultChatSide = "left",
  onChatSideChange,
  defaultChatWidth = DEFAULT_CHAT_WIDTH,
  onChatWidthChange,
  onChatExpandedChange,
  children,
  ...sidebar
}: AiWorkspaceProps) {
  const [chatOpen, setChatOpen] = useState(defaultChatOpen);
  const [chatSide, setChatSide] = useState(defaultChatSide);
  const [chatWidth, setChatWidth] = useState(defaultChatWidth);
  const [chatExpanded, setChatExpanded] = useState(false);

  function changeChatOpen(open: boolean) {
    setChatOpen(open);
    if (open !== chatOpen) onChatOpenChange?.(open);
  }

  // 狭い画面ではチャット欄がアプリ画面を覆うので、閉じてアプリ画面を見せる。
  // 利用者が選んだ開閉ではないので、onChatOpenChange では知らせない
  function revealApp() {
    if (window.matchMedia("(width < 64rem)").matches) setChatOpen(false);
  }

  function toggleChatSide() {
    const next = chatSide === "left" ? "right" : "left";
    setChatSide(next);
    onChatSideChange?.(next);
  }

  function toggleChatExpanded() {
    setChatExpanded(!chatExpanded);
    onChatExpandedChange?.(!chatExpanded);
  }

  // 広げたときは、画面に余裕があればアプリ画面を 20rem 残し、なければチャット欄だけにする
  const chatWidthClass = chatExpanded
    ? "xl:w-[calc(100%-20rem)]"
    : // 幅を変えたあとでウィンドウを狭めても、アプリ画面に 20rem を残す
      "lg:w-(--chat-width) lg:max-w-[calc(100%-20rem)]";
  const appClass = chatExpanded ? "hidden xl:block" : "hidden lg:block";
  const appBorder = chatSide === "right" ? "border-r" : "border-l";

  return (
    <SidebarProvider className="h-svh">
      <AiWorkspaceSidebar
        {...sidebar}
        onMenuSelect={(id) => {
          sidebar.onMenuSelect(id);
          revealApp();
        }}
        onOpenAccount={() => {
          sidebar.onOpenAccount();
          revealApp();
        }}
        onChatSelect={(id) => {
          sidebar.onChatSelect(id);
          changeChatOpen(true);
        }}
        onNewChat={() => {
          sidebar.onNewChat();
          changeChatOpen(true);
        }}
      />
      <SidebarInset className="min-h-0 min-w-0">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger aria-label="サイドバーを開閉する" />
          <h1 className="min-w-0 flex-1 truncate text-sm font-medium">{title}</h1>
          <Button
            variant={chatOpen ? "secondary" : "ghost"}
            size="sm"
            aria-expanded={chatOpen}
            onClick={() => changeChatOpen(!chatOpen)}
          >
            <MessageSquareIcon />
            チャット
          </Button>
        </header>
        {/* 左右は order で入れ替える。要素を動かさないので、スクロール位置やアプリ内の iframe が保たれる */}
        <div
          className="flex min-h-0 flex-1"
          style={{ "--chat-width": `${chatWidth}px` } as CSSProperties}
        >
          <AiWorkspaceChat
            key={sidebar.activeChatId}
            className={`w-full lg:shrink-0 ${chatWidthClass} ${chatSide === "right" ? "lg:order-last" : ""}`}
            open={chatOpen}
            title={chatTitle}
            messages={messages}
            isResponding={isResponding}
            prompt={chatPrompt}
            onSend={onSend}
            unavailableReason={unavailableReason}
            inputNote={inputNote}
            side={chatSide}
            onToggleSide={toggleChatSide}
            expanded={chatExpanded}
            onToggleExpanded={toggleChatExpanded}
          />
          {chatOpen && !chatExpanded && (
            <AiWorkspaceResizeHandle
              side={chatSide}
              width={chatWidth}
              onResize={(width) => {
                setChatWidth(width);
                onChatWidthChange?.(width);
              }}
            />
          )}
          <section
            aria-label="アプリ画面"
            tabIndex={0}
            className={`min-w-0 flex-1 overflow-auto ${chatOpen ? appClass : ""} ${chatExpanded ? appBorder : ""}`}
          >
            {children}
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
