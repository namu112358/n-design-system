import { expect, userEvent, waitFor, within } from "storybook/test";

import preview from "../../.storybook/preview.js";
import { Button } from "./button.js";
import { Toaster, toast } from "./toast.js";

/**
 * 操作の結果を短く知らせる通知。アプリに `Toaster` を 1 つ置き、`toast.add()` で表示する。
 */
const meta = preview.meta({
  title: "Components/Toast",
  component: Toaster,
  tags: ["autodocs"],
  render: () => (
    <Toaster>
      <Button
        variant="outline"
        onClick={() =>
          toast.add({ type: "success", title: "保存しました", description: "変更はすぐに反映されます" })
        }
      >
        保存する
      </Button>
    </Toaster>
  ),
});

export default meta;

export const Default = meta.story({ parameters: { chromatic: { disableSnapshot: false } } });

export const ShouldOpenAndClose = meta.story({
  tags: ["!dev", "!autodocs", "!manifest"],
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(body.getByRole("button", { name: "保存する" }));
    // 閉じるボタンは、通知に触れるまで支援技術から隠れている
    await userEvent.hover(await body.findByText("変更はすぐに反映されます"));
    await userEvent.click(await body.findByRole("button", { name: "Close toast" }));
    await waitFor(() => expect(body.queryByText("変更はすぐに反映されます")).toBeNull());
  },
});
