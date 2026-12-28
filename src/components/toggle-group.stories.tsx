import { expect, fn, userEvent } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group.js";

const meta = preview.meta({
  title: "Components/ToggleGroup",
  component: ToggleGroup,
  tags: ["autodocs"],
  args: { "aria-label": "表示する範囲", defaultValue: ["week"], onValueChange: fn() },
  render: (args) => (
    <ToggleGroup {...args}>
      <ToggleGroupItem value="day">日</ToggleGroupItem>
      <ToggleGroupItem value="week">週</ToggleGroupItem>
      <ToggleGroupItem value="month">月</ToggleGroupItem>
    </ToggleGroup>
  ),
});

export default meta;

export const Default = meta.story({
  play: async ({ args, canvas }) => {
    await expect(canvas.getByRole("button", { name: "週" })).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(canvas.getByRole("button", { name: "月" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["month"], expect.anything());
    await expect(canvas.getByRole("button", { name: "週" })).toHaveAttribute("aria-pressed", "false");
    await userEvent.keyboard("{ArrowLeft}{Enter}");
    await expect(canvas.getByRole("button", { name: "週" })).toHaveAttribute("aria-pressed", "true");
  },
});

export const Outline = meta.story({
  args: { variant: "outline", spacing: 0 },
  parameters: { chromatic: { disableSnapshot: false } },
});

export const Vertical = meta.story({ args: { variant: "outline", spacing: 0, orientation: "vertical" } });

export const Multiple = meta.story({
  args: { multiple: true, "aria-label": "通知の方法" },
  play: async ({ args, canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "日" }));
    await expect(args.onValueChange).toHaveBeenLastCalledWith(["week", "day"], expect.anything());
  },
});
