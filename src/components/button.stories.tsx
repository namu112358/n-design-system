import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fn, userEvent, within } from "storybook/test";

import { Button } from "./button.js";

const meta = {
  title: "Components/Button",
  component: Button,
  parameters: { chromatic: { disableSnapshot: false } },
  args: { children: "保存する", onClick: fn() },
  argTypes: {
    variant: {
      control: "select",
      options: ["default", "secondary", "outline", "ghost", "destructive", "link"],
    },
    size: { control: "select", options: ["xs", "sm", "default", "lg", "icon", "icon-xs", "icon-sm", "icon-lg"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ args, canvasElement }) => {
    const button = within(canvasElement).getByRole("button", { name: "保存する" });
    await userEvent.click(button);
    await expect(args.onClick).toHaveBeenCalledOnce();
    // Tailwind のクラスが実際に効いていること
    await expect(getComputedStyle(button).height).toBe("32px");
  },
};

export const Secondary: Story = { args: { variant: "secondary" } };
export const Outline: Story = { args: { variant: "outline" } };
export const Ghost: Story = { args: { variant: "ghost" } };
export const Destructive: Story = { args: { variant: "destructive", children: "削除する" } };

export const Link: Story = { args: { variant: "link" } };

export const Dark: Story = { globals: { theme: "dark" } };
export const DarkLink: Story = { args: { variant: "link" }, globals: { theme: "dark" } };
export const DarkDestructive: Story = {
  args: { variant: "destructive", children: "削除する" },
  globals: { theme: "dark" },
};

export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole("button")).toBeDisabled();
  },
};
