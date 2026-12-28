"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarTrigger,
  useSidebar,
} from "@n-design-system/ui";
import { ChevronsUpDownIcon, CircleUserIcon, SquarePenIcon, type LucideIcon } from "lucide-react";

export type AiWorkspaceMenuItem = { id: string; label: string; icon: LucideIcon };
export type AiChatHistoryGroup = { label: string; chats: { id: string; title: string }[] };

export type AiWorkspaceSidebarProps = {
  menu: AiWorkspaceMenuItem[];
  activeMenuId: string;
  onMenuSelect: (id: string) => void;
  /** 「今日」などの見出しごとにまとめた履歴 */
  history: AiChatHistoryGroup[];
  activeChatId: string;
  onChatSelect: (id: string) => void;
  onNewChat: () => void;
  userName: string;
  onOpenAccount: () => void;
  onSignOut: () => void;
};

export function AiWorkspaceSidebar({
  menu,
  activeMenuId,
  onMenuSelect,
  history,
  activeChatId,
  onChatSelect,
  onNewChat,
  userName,
  onOpenAccount,
  onSignOut,
}: AiWorkspaceSidebarProps) {
  const { setOpenMobile } = useSidebar();

  // スマートフォンではサイドバーが画面を覆うので、選んだら閉じる
  function selectAndClose(action: () => void) {
    action();
    setOpenMobile(false);
  }

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader>
        {/* スマートフォンでは画面を覆うので、中にも閉じるボタンを置く */}
        <SidebarTrigger className="self-end md:hidden" aria-label="サイドバーを閉じる" />
        <nav aria-label="メニュー">
          <SidebarMenu>
            {menu.map(({ id, label, icon: Icon }) => (
              <SidebarMenuItem key={id}>
                <SidebarMenuButton
                  isActive={id === activeMenuId}
                  aria-current={id === activeMenuId ? "page" : undefined}
                  tooltip={label}
                  onClick={() => selectAndClose(() => onMenuSelect(id))}
                >
                  <Icon />
                  <span>{label}</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </nav>
      </SidebarHeader>

      {/* メニューは上に固定し、履歴だけをスクロールさせる */}
      <div className="border-sidebar-border border-t p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="新しいチャット" onClick={() => selectAndClose(onNewChat)}>
              <SquarePenIcon />
              <span>新しいチャット</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </div>
      <SidebarContent className="group-data-[collapsible=icon]:invisible">
        <nav aria-label="チャット履歴">
          {history.map((group) => (
            <SidebarGroup key={group.label} className="pt-0">
              <SidebarGroupLabel>{group.label}</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {group.chats.map((chat) => (
                    <SidebarMenuItem key={chat.id}>
                      <SidebarMenuButton
                        isActive={chat.id === activeChatId}
                        aria-current={chat.id === activeChatId ? "true" : undefined}
                        onClick={() => selectAndClose(() => onChatSelect(chat.id))}
                      >
                        <span>{chat.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          ))}
        </nav>
      </SidebarContent>

      <SidebarFooter className="border-sidebar-border border-t">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger render={<SidebarMenuButton aria-label={`${userName}のメニュー`} />}>
                <CircleUserIcon />
                <span className="truncate">{userName}</span>
                <ChevronsUpDownIcon className="ml-auto" />
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" className="min-w-48">
                <DropdownMenuItem onClick={() => selectAndClose(onOpenAccount)}>アカウント設定</DropdownMenuItem>
                <DropdownMenuItem onClick={onSignOut}>ログアウト</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
