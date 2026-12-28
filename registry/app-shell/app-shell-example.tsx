"use client";

import { Button, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@n-design-system/ui";
import {
  BoxIcon,
  FileTextIcon,
  FolderIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  SettingsIcon,
  UsersIcon,
} from "lucide-react";
import { useState } from "react";

import { AppShell, type AppShellMenuGroup } from "./app-shell";

// ここから下はダミーのデータと動作。画面の移動とログアウトは、アプリのものに置き換える

const menu: AppShellMenuGroup[] = [
  { items: [{ href: "/", label: "ダッシュボード", icon: LayoutDashboardIcon }] },
  {
    label: "業務",
    items: [
      { href: "/projects", label: "プロジェクト", icon: FolderIcon },
      { href: "/customers", label: "顧客", icon: UsersIcon },
      { href: "/invoices", label: "請求書", icon: FileTextIcon },
    ],
  },
  {
    label: "管理",
    defaultClosed: true,
    items: [{ href: "/settings", label: "設定", icon: SettingsIcon }],
  },
];

type AppShellExampleProps = { defaultHref?: string; onSignOut?: () => void };

export function AppShellExample({ defaultHref = "/projects", onSignOut }: AppShellExampleProps) {
  const [currentHref, setCurrentHref] = useState(defaultHref);
  const title = menu.flatMap(({ items }) => items).find(({ href }) => href === currentHref)?.label ?? "";

  return (
    <AppShell
      name="サンプルクラウド"
      logo={
        <span className="bg-primary text-primary-foreground flex size-8 items-center justify-center rounded-lg">
          <BoxIcon aria-hidden className="size-4" />
        </span>
      }
      menu={menu}
      currentHref={currentHref}
      renderLink={(href) => (
        <a
          href={href}
          onClick={(event) => {
            event.preventDefault();
            setCurrentHref(href);
          }}
        />
      )}
      footer={
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="ログアウト" onClick={onSignOut}>
              <LogOutIcon />
              <span>ログアウト</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      }
      title={title}
      headerActions={
        <Button variant="outline" size="sm">
          ヘルプ
        </Button>
      }
    >
      <p className="text-muted-foreground p-6 text-sm">ここに「{title}」の画面を表示します。</p>
    </AppShell>
  );
}
