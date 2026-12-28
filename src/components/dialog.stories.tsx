import { useState } from "react";
import { expect, fn, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Button } from "./button.js";
import { Dialog, type DialogProps } from "./dialog.js";

function Example({ open: defaultOpen, onOpenChange, ...props }: DialogProps) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        開く
      </Button>
      <Dialog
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
  title: "Components/Dialog",
  component: Dialog,
  args: {
    open: false,
    onOpenChange: fn(),
    title: "会場の案内",
    description: "当日の流れを確かめてください。",
    children: <p>受付は、正面の入口を入って左にあります。</p>,
    footer: <Button>確かめました</Button>,
  },
  render: (args) => <Example {...args} />,
});

export default meta;

const body = within(document.body);

export const Default = meta.story({
  args: { open: true },
  parameters: { chromatic: { disableSnapshot: false } },
  play: async () => {
    await expect(await body.findByRole("dialog", { name: "会場の案内" })).toHaveAccessibleDescription(
      "当日の流れを確かめてください。",
    );
  },
});

export const Close = meta.story({
  play: async ({ canvas, args }) => {
    const trigger = canvas.getByRole("button", { name: "開く" });
    for (const close of [
      async () => userEvent.click(body.getByRole("button", { name: "閉じる" })),
      async () => userEvent.keyboard("{Escape}"),
    ]) {
      await userEvent.click(trigger);
      await body.findByRole("dialog");
      await close();
      await waitFor(() => expect(body.queryByRole("dialog")).toBeNull());
      await waitFor(() => expect(trigger).toHaveFocus());
    }
    await expect(args.onOpenChange).toHaveBeenLastCalledWith(false);
  },
});

/** 中身が長いときは、ボタンを残して中を動かす */
export const Long = meta.story({
  args: { open: true, children: <div className="h-[200vh]">長い中身</div> },
  play: async () => {
    const popup = await body.findByRole("dialog");
    await expect(popup.scrollHeight).toBeGreaterThan(popup.clientHeight);
    await expect(body.getByRole("button", { name: "確かめました" }).getBoundingClientRect().bottom).toBeLessThan(
      window.innerHeight,
    );
  },
});
