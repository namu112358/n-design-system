import { useState } from "react";
import { expect, fn, userEvent } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Field, FieldDescription, FieldLabel } from "./field.js";
import { NumberInput } from "./number-input.js";

const meta = preview.meta({
  title: "Components/NumberInput",
  component: NumberInput,
  tags: ["autodocs"],
  args: { value: 1200000, unit: "円", onValueChange: fn() },
  render: function Render({ value, onValueChange, ...args }) {
    const [current, setCurrent] = useState(value);
    return (
      <Field className="w-60">
        <FieldLabel>予算</FieldLabel>
        <NumberInput
          {...args}
          value={current}
          onValueChange={(next) => {
            setCurrent(next);
            onValueChange(next);
          }}
        />
        <FieldDescription>税込みです。</FieldDescription>
      </Field>
    );
  },
});

export default meta;

export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "予算" });
    await expect(input).toHaveValue("1,200,000");
    await expect(input).toHaveAccessibleDescription("円 税込みです。");
    await expect(input).not.toHaveAttribute("aria-roledescription");
  },
});

export const Typing = meta.story({
  args: { value: null },
  play: async ({ args, canvas }) => {
    const input = canvas.getByRole("textbox", { name: "予算" });
    await userEvent.type(input, "１２３４５");
    await userEvent.tab();
    await expect(input).toHaveValue("12,345");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(12345);

    // 空は 0 ではなく null
    await userEvent.clear(input);
    await userEvent.tab();
    await expect(args.onValueChange).toHaveBeenLastCalledWith(null);

    await userEvent.type(input, "0");
    await expect(args.onValueChange).toHaveBeenLastCalledWith(0);
  },
});
