import { expect, userEvent, within } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Checkbox, CheckboxGroup } from "./checkbox.js";
import { Field, FieldDescription, FieldError, FieldItem, FieldLabel } from "./field.js";
import { NativeSelect } from "./native-select.js";
import { RadioGroup, RadioGroupItem } from "./radio-group.js";

const meta = preview.meta({
  title: "Components/Choice",
  parameters: { chromatic: { disableSnapshot: false } },
});

export default meta;

export const Radio = meta.story({
  render: () => (
    <Field invalid>
      <FieldLabel nativeLabel={false} render={<div />}>
        届け方
      </FieldLabel>
      <RadioGroup defaultValue="mail">
        {[
          ["mail", "メール"],
          ["post", "郵送"],
        ].map(([value, label]) => (
          <FieldItem key={value}>
            <RadioGroupItem value={value} />
            <FieldLabel className="font-normal">{label}</FieldLabel>
          </FieldItem>
        ))}
      </RadioGroup>
      <FieldError>いまは郵送だけを選べます。</FieldError>
    </Field>
  ),
  play: async ({ canvas }) => {
    const group = canvas.getByRole("radiogroup", { name: "届け方" });
    await expect(group).toHaveAccessibleDescription("いまは郵送だけを選べます。");
    await userEvent.click(within(group).getByText("郵送"));
    await expect(within(group).getByRole("radio", { name: "郵送" })).toBeChecked();
    await userEvent.keyboard("{ArrowUp}");
    await expect(within(group).getByRole("radio", { name: "メール" })).toBeChecked();
  },
});

export const Checkboxes = meta.story({
  render: () => (
    <Field>
      <FieldLabel nativeLabel={false} render={<div />}>
        受け取る知らせ
      </FieldLabel>
      <CheckboxGroup defaultValue={["news"]}>
        {[
          ["news", "新しい機能"],
          ["event", "イベント"],
        ].map(([value, label]) => (
          <FieldItem key={value}>
            <Checkbox value={value} />
            <FieldLabel className="font-normal">{label}</FieldLabel>
          </FieldItem>
        ))}
      </CheckboxGroup>
    </Field>
  ),
  play: async ({ canvas }) => {
    const group = within(canvas.getByRole("group", { name: "受け取る知らせ" }));
    await userEvent.click(group.getByText("イベント"));
    await expect(group.getByRole("checkbox", { name: "イベント" })).toBeChecked();
    await expect(group.getByRole("checkbox", { name: "新しい機能" })).toBeChecked();
  },
});

export const Select = meta.story({
  render: () => (
    <Field>
      <FieldLabel>都道府県</FieldLabel>
      <NativeSelect defaultValue="">
        <option value="">選んでください</option>
        <option value="tokyo">東京都</option>
        <option value="osaka">大阪府</option>
      </NativeSelect>
      <FieldDescription>送料の計算に使います。</FieldDescription>
    </Field>
  ),
  play: async ({ canvas }) => {
    const select = canvas.getByRole("combobox", { name: "都道府県" });
    await expect(select).toHaveAccessibleDescription("送料の計算に使います。");
    await userEvent.selectOptions(select, "大阪府");
    await expect(select).toHaveValue("osaka");
  },
});
