import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Button } from "./button.js";
import { ConfirmDialog, type ConfirmDialogProps } from "./confirm-dialog.js";

function Example({ open: defaultOpen, onOpenChange, ...props }: ConfirmDialogProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        削除
      </Button>
      <ConfirmDialog
        {...props}
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange(next);
        }}
      />
    </>
  );
}

const meta = preview.meta({
  title: "Components/ConfirmDialog",
  component: ConfirmDialog,
  args: {
    open: true,
    title: "「春のキャンペーン」を削除しますか?",
    description: "中のファイルもすべて消えます。この操作は取り消せません。",
    confirmLabel: "削除する",
    destructive: true,
    onConfirm: fn(),
    onOpenChange: fn(),
  },
  render: (args) => <Example {...args} />,
});

export default meta;

const body = within(document.body);

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const OpenAndCancel = meta.story({
  args: { open: false },
  play: async ({ args, canvas }) => {
    const trigger = canvas.getByRole("button", { name: "削除" });
    await userEvent.click(trigger);
    const dialog = await body.findByRole("alertdialog", { name: args.title });
    await expect(dialog).toHaveAccessibleDescription(/取り消せません/);
    await userEvent.click(body.getByRole("button", { name: "キャンセル" }));
    await waitFor(() => expect(body.queryByRole("alertdialog")).toBeNull());
    await expect(trigger).toHaveFocus();
    await expect(args.onConfirm).not.toHaveBeenCalled();
  },
});

export const Confirm = meta.story({
  play: async ({ args }) => {
    await userEvent.click(await body.findByRole("button", { name: "削除する" }));
    await expect(args.onConfirm).toHaveBeenCalledOnce();
    // 閉じるのは使う側に任せる
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
});

export const Pending = meta.story({
  args: { pending: true },
  play: async ({ args }) => {
    const confirm = await body.findByRole("button", { name: "削除する" });
    await expect(confirm).toHaveAttribute("aria-disabled", "true");
    confirm.focus();
    await userEvent.keyboard("{Enter}{Escape}");
    await expect(args.onConfirm).not.toHaveBeenCalled();
    await expect(args.onOpenChange).not.toHaveBeenCalled();
  },
});

export const LongContent = meta.story({
  args: {
    description: Array.from({ length: 60 }, (_, index) => <p key={index}>消えるファイル {index + 1}</p>),
    children: <p>{"long-name-without-spaces-".repeat(5)}</p>,
  },
  globals: { viewport: { value: "mobile1" } },
  play: async () => {
    const dialog = await body.findByRole("alertdialog");
    const button = body.getByRole("button", { name: "削除する" }).getBoundingClientRect();
    await expect(button.bottom).toBeLessThanOrEqual(window.innerHeight);
    await expect(dialog.scrollWidth).toBeLessThanOrEqual(dialog.clientWidth);
  },
});
