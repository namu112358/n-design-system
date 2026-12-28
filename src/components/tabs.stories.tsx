import {
  ChartColumnIcon,
  FlagIcon,
  GitPullRequestIcon,
  HouseIcon,
  SettingsIcon,
  TrendingUpIcon,
} from "lucide-react";
import { expect, userEvent, waitFor } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs.js";

const items = [
  { value: "overview", label: "概要", icon: HouseIcon },
  { value: "issues", label: "課題", icon: FlagIcon },
  { value: "metrics", label: "指標", icon: ChartColumnIcon },
  { value: "trends", label: "推移", icon: TrendingUpIcon },
  { value: "pulls", label: "変更依頼", icon: GitPullRequestIcon },
  { value: "settings", label: "設定", icon: SettingsIcon },
];

const meta = preview.meta({
  title: "Components/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  args: { defaultValue: "overview" },
  render: (args) => (
    <Tabs {...args}>
      <TabsList aria-label="プロジェクト">
        {items.map(({ value, label, icon: Icon }) => (
          <TabsTrigger key={value} value={value}>
            <Icon aria-hidden />
            {label}
          </TabsTrigger>
        ))}
      </TabsList>
      {items.map(({ value, label }) => (
        <TabsContent key={value} value={value}>
          {label}の内容
        </TabsContent>
      ))}
    </Tabs>
  ),
});

export default meta;

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const Dark = meta.story({
  globals: { theme: "dark" },
  parameters: { chromatic: { disableSnapshot: false } },
});

export const Switch = meta.story({
  play: async ({ canvas }) => {
    const overview = canvas.getByRole("tab", { name: "概要" });
    const issues = canvas.getByRole("tab", { name: "課題" });
    const line = (tab: HTMLElement) => getComputedStyle(tab, "::after");

    await userEvent.click(issues);
    await expect(issues).toHaveAttribute("aria-selected", "true");
    await waitFor(() => expect(canvas.getByRole("tabpanel")).toHaveTextContent("課題の内容"));
    await waitFor(() => expect([line(overview).opacity, line(issues).opacity]).toEqual(["0", "1"]));
    // ポインターが乗ったままでも、選択中の文字は下線と同じ色
    await waitFor(() => expect(getComputedStyle(issues).color).toBe(line(issues).backgroundColor));

    await userEvent.keyboard("{ArrowLeft}{Enter}");
    await expect(overview).toHaveFocus();
    await waitFor(() => expect(canvas.getByRole("tabpanel")).toHaveTextContent("概要の内容"));
  },
});

/** 幅が足りないときは、折り返さずに横へスクロールする */
export const Narrow = meta.story({
  decorators: [(Story) => <div className="w-64"><Story /></div>],
  play: async ({ canvas }) => {
    const list = canvas.getByRole("tablist");
    await expect(list.scrollWidth).toBeGreaterThan(list.clientWidth);
    await expect(list.scrollHeight).toBe(list.clientHeight);

    await userEvent.click(canvas.getByRole("tab", { name: "概要" }));
    await userEvent.keyboard("{End}");
    await expect(canvas.getByRole("tab", { name: "設定" })).toHaveFocus();
    await waitFor(() => expect(list.scrollLeft).toBeGreaterThan(0));
  },
});
