import { Button, buttonVariants } from "@n-design-system/ui";
import { CalendarIcon, HouseIcon, SettingsIcon } from "lucide-react";
import { useState } from "react";
import { expect, fn, userEvent, waitFor } from "storybook/test";

import preview from "../../.storybook/preview";
import { AppShell } from "../app-shell/app-shell";
import { NextSteps } from "./next-steps";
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
    await expect(canvas.queryByRole("heading", { level: 3 })).toBeNull();

    await userEvent.click(canvas.getByRole("button", { name: "この案内を閉じる" }));
    await expect(canvas.queryByRole("region")).toBeNull();
  },
});

/** 主なボタンを、画面を開くリンクにしたとき */
export const LinkAction = meta.story({
  render: () => (
    <NextSteps
      title="次にやること"
      steps={[
        {
          id: "requests",
          title: "申込に返事をする",
          description: "返事をするまで、予約は決まりません。",
          isDone: false,
          actions: (
            <a href="#requests" data-slot="button" className={buttonVariants()}>
              申込を見る
            </a>
          ),
        },
      ]}
      done={{ title: "いまやることはありません" }}
    />
  ),
  play: async ({ canvas }) => {
    // 本文のリンクの色と下線は、ボタンに付かない
    const link = canvas.getByRole("link", { name: "申込を見る" });
    await expect(getComputedStyle(link).textDecorationLine).toBe("none");
    const color = getComputedStyle(link).color;
    await userEvent.hover(link);
    await waitFor(() => expect(link.getAnimations()).toHaveLength(0));
    await expect(getComputedStyle(link).color).toBe(color);
  },
});

function RemovedWhenDone() {
  const [ids, setIds] = useState(["1 つ目", "2 つ目", "3 つ目"]);
  const remove = (id: string) => setIds((current) => current.filter((other) => other !== id));
  return (
    <main className="p-6">
      {/* 案内の外で入力している間に、済みになることがある */}
      <input aria-label="メモ" className="mb-6 border" onChange={() => remove("1 つ目")} />
      <NextSteps
        title="次にやること"
        steps={ids.map((id) => ({
          id,
          title: id,
          description: "済むと、一覧から外れます。",
          isDone: false,
          actions: <Button onClick={() => remove(id)}>{id}を済みにする</Button>,
        }))}
        done={{ title: "いまやることはありません" }}
      />
    </main>
  );
}

/** 済んだものを、アプリが一覧から外すとき */
export const Removed = meta.story({
  render: () => <RemovedWhenDone />,
  play: async ({ canvas }) => {
    // 次にやるもの以外を外した後に、案内の外で入力しても、フォーカスを奪わない
    await userEvent.click(canvas.getByRole("button", { name: "まだ 2 つ目" }));
    await userEvent.click(await canvas.findByRole("button", { name: "2 つ目を済みにする" }));
    const memo = canvas.getByRole("textbox", { name: "メモ" });
    await userEvent.type(memo, "a");
    await expect(canvas.queryByRole("button", { name: "まだ 1 つ目" })).toBeNull();
    await expect(memo).toHaveFocus();

    await userEvent.click(await canvas.findByRole("button", { name: "3 つ目を済みにする" }));
    await waitFor(() => expect(canvas.getByText("いまやることはありません")).toHaveFocus());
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
