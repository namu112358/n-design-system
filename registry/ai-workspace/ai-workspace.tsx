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
  onSend: (text: string) => void;
  /** 最初にチャット欄を置く側。選んだ側を覚えておきたいときは、アプリで保存した値を渡す */
  defaultChatSide?: "left" | "right";
  onChatSideChange?: (side: "left" | "right") => void;
  /** 最初のチャット欄の幅(px)。変えた幅を覚えておきたいときは、アプリで保存した値を渡す */
  defaultChatWidth?: number;
  onChatWidthChange?: (width: number) => void;
  /** アプリ画面 */
  children: ReactNode;
};

export function AiWorkspace({
  title,
  chatTitle,
  messages,
  isResponding = false,
  onSend,
  defaultChatSide = "left",
  onChatSideChange,
  defaultChatWidth = DEFAULT_CHAT_WIDTH,
  onChatWidthChange,
  children,
  ...sidebar
}: AiWorkspaceProps) {
  const [chatOpen, setChatOpen] = useState(true);
  const [chatSide, setChatSide] = useState(defaultChatSide);
  const [chatWidth, setChatWidth] = useState(defaultChatWidth);

  // 狭い画面ではチャット欄がアプリ画面を覆うので、閉じてアプリ画面を見せる
  function revealApp() {
    if (window.matchMedia("(width < 64rem)").matches) setChatOpen(false);
  }

  function toggleChatSide() {
    const next = chatSide === "left" ? "right" : "left";
    setChatSide(next);
    onChatSideChange?.(next);
  }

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
          setChatOpen(true);
        }}
        onNewChat={() => {
          sidebar.onNewChat();
          setChatOpen(true);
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
            onClick={() => setChatOpen((open) => !open)}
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
            // 幅を変えたあとでウィンドウを狭めても、アプリ画面に 20rem を残す
            className={`w-full lg:w-(--chat-width) lg:max-w-[calc(100%-20rem)] lg:shrink-0 ${chatSide === "right" ? "lg:order-last" : ""}`}
            open={chatOpen}
            title={chatTitle}
            messages={messages}
            isResponding={isResponding}
            onSend={onSend}
            side={chatSide}
            onToggleSide={toggleChatSide}
          />
          {chatOpen && (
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
            className={`min-w-0 flex-1 overflow-auto ${chatOpen ? "hidden lg:block" : ""}`}
          >
            {children}
          </section>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
