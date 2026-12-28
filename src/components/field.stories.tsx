import { expect, userEvent } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Field, FieldControl, FieldDescription, FieldError, FieldLabel } from "./field.js";
import { Input } from "./input.js";
import { Textarea } from "./textarea.js";

const meta = preview.meta({
  title: "Components/Field",
  component: Field,
  tags: ["autodocs"],
  decorators: [(Story) => <div className="max-w-sm"><Story /></div>],
});

export default meta;

export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <Field>
      <FieldLabel required>会社名</FieldLabel>
      <Input required />
      <FieldDescription>請求書の宛名に使います。</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "会社名" });
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleDescription("請求書の宛名に使います。");
    await userEvent.click(canvas.getByText("会社名"));
    await expect(input).toHaveFocus();
  },
});

export const Invalid = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <Field invalid>
      <FieldLabel>メールアドレス</FieldLabel>
      <Input type="email" defaultValue="hanako" />
      <FieldDescription>お知らせの送り先です。</FieldDescription>
      <FieldError>「@」を含めて入力してください。</FieldError>
    </Field>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole("textbox", { name: "メールアドレス" });
    await expect(input).toBeInvalid();
    await expect(input).toHaveAccessibleDescription(
      "お知らせの送り先です。 「@」を含めて入力してください。",
    );
  },
});

export const WithTextarea = meta.story({
  render: () => (
    <Field>
      <FieldLabel>メモ</FieldLabel>
      <Textarea />
      <FieldDescription>社内だけに表示します。</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const textarea = canvas.getByRole("textbox", { name: "メモ" });
    await expect(textarea.tagName).toBe("TEXTAREA");
    await expect(textarea).toHaveAccessibleDescription("社内だけに表示します。");
    await userEvent.type(textarea, "一行目{Enter}二行目");
    await expect(textarea).toHaveValue("一行目\n二行目");
  },
});

export const WithSelect = meta.story({
  render: () => (
    <Field>
      <FieldLabel>表示する言語</FieldLabel>
      <FieldControl
        render={
          <select>
            <option>日本語</option>
            <option>English</option>
          </select>
        }
        className="border-input h-8 rounded-lg border bg-transparent px-2 text-sm"
      />
    </Field>
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "表示する言語" });
    await userEvent.selectOptions(select, "English");
    await expect(select).toHaveValue("English");
  },
});
