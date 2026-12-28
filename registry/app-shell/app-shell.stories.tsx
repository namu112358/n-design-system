import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview";
import { AppShellExample } from "./app-shell-example";

const meta = preview.meta({
  title: "Templates/AppShell",
  component: AppShellExample,
  parameters: { layout: "fullscreen" },
  args: { onSignOut: fn() },
  globals: { viewport: { value: "desktop" } },
});

export default meta;

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const Navigate = meta.story({
  play: async ({ args, canvas }) => {
    const menu = within(canvas.getByRole("navigation", { name: "メニュー" }));
    await expect(menu.getByRole("link", { current: "page" })).toHaveTextContent("プロジェクト");
    await userEvent.click(menu.getByRole("link", { name: "顧客" }));
    await expect(menu.getByRole("link", { current: "page" })).toHaveTextContent("顧客");
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("顧客");

    await expect(menu.queryByRole("link", { name: "設定" })).toBeNull();
    await userEvent.click(menu.getByRole("button", { name: "管理" }));
    await expect(await menu.findByRole("link", { name: "設定" })).toBeVisible();

    await userEvent.click(canvas.getByRole("button", { name: "ログアウト" }));
    await expect(args.onSignOut).toHaveBeenCalledOnce();
  },
});

export const CurrentInClosedGroup = meta.story({
  args: { defaultHref: "/settings" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "設定", current: "page" })).toBeVisible();
  },
});

export const IconOnly = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーを開閉する" }));
    // 閉じたまとまりの項目も、アイコンで選べる
    const settings = await canvas.findByRole("link", { name: "設定" });
    await expect(settings).toBeVisible();

    // 選んでから幅を戻すと、いまいる画面のまとまりが開いている
    await userEvent.click(settings);
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーを開閉する" }));
    await expect(canvas.getByRole("button", { name: "管理" })).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("link", { name: "設定", current: "page" })).toBeVisible();
  },
});

export const Narrow = meta.story({
  globals: { viewport: { value: "mobile1" } },
  play: async ({ canvas }) => {
    const body = within(document.body);
    await userEvent.click(canvas.getByRole("button", { name: "サイドバーを開閉する" }));
    const sidebar = within(await body.findByRole("dialog"));
    await userEvent.click(sidebar.getByRole("link", { name: "顧客" }));
    await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
    await expect(canvas.getByRole("heading", { level: 1 })).toHaveTextContent("顧客");
  },
});
