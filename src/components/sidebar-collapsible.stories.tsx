import preview from "../../.storybook/preview.js";
import { expect, screen, userEvent, waitFor } from "storybook/test";
import { FolderIcon, HomeIcon, LifeBuoyIcon, SettingsIcon } from "lucide-react";

import { SidebarGroupCollapsible, SidebarMenuCollapsible } from "./sidebar-collapsible.js";
import {
  Sidebar,
  SidebarContent,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarTrigger,
} from "./sidebar.js";

/**
 * 2 段のサイドバーメニュー。見出しで開閉するまとまり(SidebarGroupCollapsible)と、
 * 押すと子の項目が開く項目(SidebarMenuCollapsible)を組み合わせる。
 */
const meta = preview.meta({
  title: "Components/SidebarCollapsible",
  component: SidebarMenuCollapsible,
  subcomponents: { SidebarGroupCollapsible },
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  args: { label: "設定", isActive: true },
  argTypes: { icon: { control: false } },
});

export default meta;

function SubItem({ label, current }: { label: string; current?: boolean }) {
  return (
    <SidebarMenuSubItem>
      <SidebarMenuSubButton
        href="#"
        // テストのページごと移動しないようにする
        onClick={(event) => event.preventDefault()}
        isActive={current}
        aria-current={current ? "page" : undefined}
      >
        <span>{label}</span>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}

function Example({ sidebarOpen, ...args }: { sidebarOpen: boolean; label: string; isActive?: boolean }) {
  return (
    <SidebarProvider defaultOpen={sidebarOpen}>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarGroupCollapsible label="ワークスペース">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="ホーム">
                  <HomeIcon />
                  <span>ホーム</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuCollapsible icon={<FolderIcon />} label="プロジェクト">
                <SubItem label="進行中" />
                <SubItem label="完了" />
              </SidebarMenuCollapsible>
              <SidebarMenuCollapsible icon={<SettingsIcon />} {...args}>
                <SubItem label="一般" />
                <SubItem label="メンバー" current />
                <SubItem label="請求" />
              </SidebarMenuCollapsible>
            </SidebarMenu>
          </SidebarGroupCollapsible>
          <SidebarGroupCollapsible label="サポート" defaultOpen={false}>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="ヘルプ">
                  <LifeBuoyIcon />
                  <span>ヘルプ</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarGroupCollapsible>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <SidebarTrigger className="m-2" />
      </SidebarInset>
    </SidebarProvider>
  );
}

export const TwoLevels = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => <Example {...args} sidebarOpen />,
});

/** アイコンだけに畳むと、子の項目は親のアイコンの横に出る */
export const IconOnly = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => <Example {...args} sidebarOpen={false} />,
  play: async ({ canvas }) => {
    // 見出しを押せないので、閉じたまとまりの項目も出ている
    await expect(canvas.getByRole("button", { name: "ヘルプ" })).toBeVisible();

    const trigger = canvas.getByRole("button", { name: "設定" });
    await expect(trigger).toHaveAttribute("data-active");
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByRole("link", { name: "請求" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

    await userEvent.click(trigger);
    await waitFor(() => expect(screen.getByRole("dialog", { name: "設定" })).toBeVisible());
  },
});

export const ShouldToggleItem = meta.story({
  name: "親の項目を押すと、子の項目が開閉する",
  tags: ["!dev", "!autodocs", "!manifest"],
  render: TwoLevels.input.render,
  play: async ({ canvas }) => {
    const settings = canvas.getByRole("button", { name: "設定" });
    // いまいる画面を含む項目は、最初から開いている
    await expect(settings).toHaveAttribute("aria-expanded", "true");
    await expect(settings).not.toHaveAttribute("data-active");
    await userEvent.click(settings);
    await waitFor(() => expect(canvas.queryByRole("link", { name: "メンバー" })).toBeNull());
    await expect(settings).toHaveAttribute("aria-expanded", "false");
    await expect(settings).toHaveAttribute("data-active");

    const projects = canvas.getByRole("button", { name: "プロジェクト" });
    projects.focus();
    await userEvent.keyboard("{Enter}");
    await expect(await canvas.findByRole("link", { name: "進行中" })).toBeVisible();
  },
});

export const ShouldToggleGroup = meta.story({
  name: "見出しを押すと、まとまりごと開閉する",
  tags: ["!dev", "!autodocs", "!manifest"],
  render: TwoLevels.input.render,
  play: async ({ canvas }) => {
    const label = canvas.getByRole("button", { name: "ワークスペース" });
    await userEvent.click(label);
    await waitFor(() => expect(canvas.queryByRole("button", { name: "ホーム" })).toBeNull());
    await userEvent.click(label);
    await expect(await canvas.findByRole("button", { name: "ホーム" })).toBeVisible();
  },
});

export const ShouldKeepStateAcrossWidth = meta.story({
  name: "アイコンだけに畳んで戻しても、開閉とフォーカスが残る",
  tags: ["!dev", "!autodocs", "!manifest"],
  render: TwoLevels.input.render,
  play: async ({ canvas }) => {
    const settings = canvas.getByRole("button", { name: "設定" });
    settings.focus();
    await userEvent.keyboard("{Control>}b{/Control}");
    await waitFor(() => expect(canvas.queryByRole("link", { name: "メンバー" })).toBeNull());
    await expect(settings).toHaveFocus();
    await userEvent.keyboard("{Control>}b{/Control}");
    await expect(await canvas.findByRole("link", { name: "メンバー" })).toBeVisible();
    await waitFor(() => expect(canvas.queryByRole("button", { name: "ヘルプ" })).toBeNull());
  },
});

export const ShouldForgetPopupAcrossWidth = meta.story({
  name: "子の一覧を出したまま幅を戻すと、次に畳んだときは閉じている",
  tags: ["!dev", "!autodocs", "!manifest"],
  render: (args) => <Example {...args} sidebarOpen={false} />,
  play: async ({ canvas }) => {
    const settings = canvas.getByRole("button", { name: "設定" });
    await userEvent.click(settings);
    await screen.findByRole("dialog", { name: "設定" });
    await userEvent.keyboard("{Control>}b{/Control}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await userEvent.keyboard("{Control>}b{/Control}");
    await waitFor(() => expect(canvas.queryByRole("link", { name: "メンバー" })).toBeNull());
    await expect(screen.queryByRole("dialog")).toBeNull();
  },
});
