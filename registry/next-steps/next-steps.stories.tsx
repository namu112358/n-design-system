import { CalendarIcon, HouseIcon, SettingsIcon } from "lucide-react";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import preview from "../../.storybook/preview";
import { AppShell } from "../app-shell/app-shell";
import { SetupStepsExample, TaskStepsExample } from "./next-steps-example";

const meta = preview.meta({
  title: "Templates/NextSteps",
  component: SetupStepsExample,
  parameters: { layout: "fullscreen" },
  render: (args) => (
    <main className="p-6">
      <SetupStepsExample {...args} />
    </main>
  ),
});

export default meta;

const menu = [
  {
    items: [
      { href: "#home", label: "ホーム", icon: HouseIcon },
      { href: "#bookings", label: "予約", icon: CalendarIcon },
      { href: "#settings", label: "設定", icon: SettingsIcon },
    ],
  },
];

/** 使い始めの準備を、ホームに出した形 */
export const Setup = meta.story({
  globals: { viewport: { value: "desktop" } },
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <AppShell name="サンプル予約" currentHref="#home" menu={menu} title="ホーム">
      <div className="p-6">
        <SetupStepsExample {...args} />
      </div>
    </AppShell>
  ),
});

/** 使っている間、そのときにやることを出し続ける形 */
export const Tasks = meta.story({
  globals: { viewport: { value: "desktop" } },
  parameters: { chromatic: { disableSnapshot: false } },
  render: (args) => (
    <AppShell name="サンプル予約" currentHref="#home" menu={menu} title="ホーム">
      <div className="p-6">
        <TaskStepsExample {...args} doneIds={[]} />
      </div>
    </AppShell>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByText("残り 2 件")).toBeVisible();
    await expect(canvas.queryByRole("progressbar")).toBeNull();
  },
});

/** すべて済んだ後に開いたとき */
export const AllDone = meta.story({
  args: { doneIds: ["shop", "menu", "hours", "publish"] },
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("準備ができました")).toBeVisible();
    await expect(canvas.queryByRole("heading", { level: 3 })).toBeNull();
    await userEvent.click(canvas.getByRole("button", { name: "一覧を見る" }));
    // 任意のものは、残っていても済んだとみなす
    await expect(canvas.getByRole("button", { name: "まだ スタッフを招待する 任意" })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "一覧を畳む" }));
  },
});

export const Advance = meta.story({
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("progressbar")).toHaveAccessibleName("4 個のうち 1 個が済み");
    const menuStep = canvas.getByRole("button", { name: "まだ メニューを登録する" });
    await expect(menuStep).toHaveAttribute("aria-expanded", "true");

    // 済んだら次が開き、フォーカスも移る
    await userEvent.click(canvas.getByRole("button", { name: "メニューを登録" }));
    const hoursStep = canvas.getByRole("button", { name: "まだ 予約を受ける日時を決める" });
    await waitFor(() => expect(hoursStep).toHaveFocus());
    await expect(hoursStep).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByRole("button", { name: "済み メニューを登録する" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    // 任意のものは飛ばして、次を開く
    await userEvent.click(canvas.getByRole("button", { name: "日時を決める" }));
    await userEvent.click(await canvas.findByRole("button", { name: "公開の前に確かめる" }));
    await waitFor(() => expect(canvas.getByText("準備ができました")).toHaveFocus());

    await userEvent.click(canvas.getByRole("button", { name: "この案内を閉じる" }));
    await expect(canvas.queryByRole("region")).toBeNull();
  },
});

export const ReadOnly = meta.story({
  args: { canEdit: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/料金とかかる時間/)).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "メニューを登録" })).toBeNull();
    await expect(canvas.queryByRole("link")).toBeNull();
  },
});

export const LoadFailed = meta.story({
  args: { status: "error", onRetry: fn() },
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("はじめの準備を読み込めませんでした。");
    await userEvent.click(canvas.getByRole("button", { name: "読み込み直す" }));
    await expect(args.onRetry).toHaveBeenCalledOnce();
  },
});

export const Narrow = meta.story({
  globals: { viewport: { value: "mobile1" } },
  play: async () => {
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
  },
});
