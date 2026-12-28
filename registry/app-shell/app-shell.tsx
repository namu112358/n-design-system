"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupCollapsible,
  SidebarGroupContent,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "@n-design-system/ui";
import type { LucideIcon } from "lucide-react";
import { useState, type ReactElement, type ReactNode } from "react";

export type AppShellMenuItem = { href: string; label: string; icon: LucideIcon };
export type AppShellMenuGroup = {
  /** 渡すと、見出しを押して開閉できるまとまりになる */
  label?: string;
  /** 最初は閉じておく。いまいる画面が中にあるときは開く */
  defaultClosed?: boolean;
  items: AppShellMenuItem[];
};

type AppShellProps = {
  /** サイドバーの上に出すサービスや会社の名前 */
  name: string;
  /** 名前の左に出す 32px のロゴ。名前が隣にあるので、alt は空にする */
  logo?: ReactNode;
  menu: AppShellMenuGroup[];
  /** いまいる画面の href */
  currentHref: string;
  /** メニューのリンク。Next.js などでは、(href) => <Link href={href} /> を渡す */
  renderLink?: (href: string) => ReactElement;
  /** サイドバーの下に置く、ログアウトなどのボタン */
  footer?: ReactNode;
  /** ヘッダーに出す、いまの画面の名前 */
  title: string;
  /** ヘッダーの右に置くボタン */
  headerActions?: ReactNode;
  /** アプリ画面。main の中に入る */
  children: ReactNode;
};

/** 管理画面の枠。左にサイドバー、上にヘッダー、その下にアプリ画面を出す */
export function AppShell({
  name,
  logo,
  menu,
  currentHref,
  renderLink = (href) => <a href={href} />,
  footer,
  title,
  headerActions,
  children,
}: AppShellProps) {
  return (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          {/* スマートフォンでは画面を覆うので、中にも閉じるボタンを置く */}
          <SidebarTrigger className="self-end md:hidden" aria-label="サイドバーを閉じる" />
          <div className="flex min-h-8 items-center gap-2 px-2 group-data-[collapsible=icon]:px-0">
            {logo && <div className="flex size-8 shrink-0 items-center justify-center">{logo}</div>}
            <span className="min-w-0 text-sm font-semibold wrap-anywhere group-data-[collapsible=icon]:sr-only">
              {name}
            </span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <nav aria-label="メニュー">
            {menu.map((group) => (
              <MenuGroup key={group.items[0]?.href} {...{ group, currentHref, renderLink }} />
            ))}
          </nav>
        </SidebarContent>
        {footer && <SidebarFooter className="border-sidebar-border border-t">{footer}</SidebarFooter>}
      </Sidebar>
      <SidebarInset className="min-w-0">
        <header className="bg-background sticky top-0 z-10 flex min-h-12 shrink-0 items-center gap-2 border-b px-3">
          <SidebarTrigger aria-label="サイドバーを開閉する" />
          <h1 className="min-w-0 flex-1 truncate text-sm font-medium">{title}</h1>
          {headerActions}
        </header>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}

type MenuGroupProps = Required<Pick<AppShellProps, "currentHref" | "renderLink">> & { group: AppShellMenuGroup };

function MenuGroup({ group: { label, defaultClosed = false, items }, currentHref, renderLink }: MenuGroupProps) {
  const { setOpenMobile } = useSidebar();
  const hasCurrent = items.some(({ href }) => href === currentHref);
  const [open, setOpen] = useState(hasCurrent || !defaultClosed);
  const [hadCurrent, setHadCurrent] = useState(hasCurrent);
  // 画面の中のリンクなどから移ってきたときも開く。開いた後は、手で閉じられる
  if (hasCurrent !== hadCurrent) {
    setHadCurrent(hasCurrent);
    if (hasCurrent) setOpen(true);
  }

  const links = (
    <SidebarMenu>
      {items.map(({ href, label: itemLabel, icon: Icon }) => (
        <SidebarMenuItem key={href}>
          <SidebarMenuButton
            render={renderLink(href)}
            isActive={href === currentHref}
            aria-current={href === currentHref ? "page" : undefined}
            tooltip={itemLabel}
            // スマートフォンではサイドバーが画面を覆うので、選んだら閉じる
            onClick={() => setOpenMobile(false)}
          >
            <Icon />
            <span>{itemLabel}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  );

  if (!label) {
    return (
      <SidebarGroup>
        <SidebarGroupContent>{links}</SidebarGroupContent>
      </SidebarGroup>
    );
  }
  return (
    <SidebarGroupCollapsible label={label} open={open} onOpenChange={setOpen}>
      {links}
    </SidebarGroupCollapsible>
  );
}
