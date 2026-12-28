import { PackageIcon } from "lucide-react";
import { expect, fn, userEvent } from "storybook/test";

import preview from "../../.storybook/preview";
import { AppShell } from "../app-shell/app-shell";
import { ListPageRecordsExample } from "./list-page-records-example";

const meta = preview.meta({
  title: "Templates/ListPageRecords",
  component: ListPageRecordsExample,
  parameters: { layout: "fullscreen" },
  args: { title: "備品", onEdit: fn() },
});

export default meta;

const rowNames = (canvas: { getAllByRole: (role: string) => HTMLElement[] }) =>
  canvas.getAllByRole("rowheader").map((cell) => cell.textContent);

export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ args, canvas }) => {
    const toggle = canvas.getByRole("button", { name: "ノートパソコン 14 型" });
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(canvas.getByText("本社 3 階")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "「ノートパソコン 14 型」を編集" }));
    await expect(args.onEdit).toHaveBeenCalledWith("A-001");
  },
});

export const Close = meta.story({
  play: async ({ canvas }) => {
    const toggle = canvas.getByRole("button", { name: "折りたたみ机" });
    await userEvent.click(toggle);
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(canvas.queryByText("置き場所")).toBeNull();
  },
});

export const Sort = meta.story({
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole("button", { name: "名前" }));
    await expect(rowNames(canvas)[0]).toBe("一眼レフカメラ");

    // 昇順でも降順でも、空の行は最後に並ぶ
    const checkBy = canvas.getByRole("button", { name: "点検の期限" });
    await userEvent.click(checkBy);
    await expect(canvas.getByRole("columnheader", { name: "点検の期限" })).toHaveAttribute("aria-sort", "ascending");
    await expect(rowNames(canvas)).toEqual([
      "会議用プロジェクター",
      "ノートパソコン 14 型",
      "デスクトップパソコン",
      "一眼レフカメラ",
      "折りたたみ机",
    ]);
    await userEvent.click(checkBy);
    await expect(canvas.getByRole("columnheader", { name: "点検の期限" })).toHaveAttribute("aria-sort", "descending");
    await expect(rowNames(canvas)[0]).toBe("デスクトップパソコン");
    await expect(rowNames(canvas).at(-1)).toBe("折りたたみ机");
  },
});

export const Filter = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    const lent = canvas.getByRole("button", { name: "貸し出し中" });
    await userEvent.click(lent);
    await expect(canvas.getByText("5 件中 2 件")).toBeVisible();
    // もう一度押すと「すべて」に戻る
    await userEvent.click(lent);
    await expect(canvas.getByText("5 件")).toBeVisible();
    await expect(canvas.getByRole("button", { name: "すべて" })).toHaveAttribute("aria-pressed", "true");

    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "種類" }), "映像");
    await expect(rowNames(canvas)).toEqual(["会議用プロジェクター", "一眼レフカメラ"]);
  },
});

export const Search = meta.story({
  play: async ({ canvas }) => {
    const search = canvas.getByRole("searchbox");
    // 全角でも見つかり、語をすべて含むものだけが残る
    await userEvent.type(search, "Ａ－００ 佐藤");
    await expect(rowNames(canvas)).toEqual(["会議用プロジェクター", "折りたたみ机"]);

    await userEvent.type(search, "該当なし");
    await expect(canvas.getByText("条件に合うものはありません。")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "条件を消す" }));
    await expect(canvas.getAllByRole("rowheader")).toHaveLength(5);
    await expect(search).toHaveValue("");
    await expect(canvas.getByRole("group", { name: "表示の条件" })).toHaveFocus();
  },
});

export const Narrow = meta.story({
  globals: { viewport: { value: "mobile1" } },
  parameters: { chromatic: { disableSnapshot: false } },
  play: async ({ canvas }) => {
    // カードになっても表として読み上げられ、横にはみ出さない
    await expect(canvas.getByRole("table", { name: "備品の一覧" })).toBeVisible();
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(window.innerWidth);
    await expect(canvas.queryByRole("columnheader")).toBeNull();

    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "並べ替え" }), "購入額(降順)");
    await expect(rowNames(canvas)[0]).toBe("一眼レフカメラ");
    await userEvent.click(canvas.getByRole("button", { name: "一眼レフカメラ" }));
    await expect(canvas.getByText("修理会社")).toBeVisible();
  },
});

export const InAppShell = meta.story({
  args: { title: undefined },
  globals: { viewport: { value: "desktop" } },
  play: async ({ canvas }) => {
    // 右端の見出しのボタンで、表が横にはみ出さない
    const frame = canvas.getByRole("table", { name: "備品の一覧" }).parentElement!;
    await expect(frame.scrollWidth).toBe(frame.clientWidth);
  },
  render: (args) => (
    <AppShell
      name="サンプルクラウド"
      menu={[{ label: "総務", items: [{ href: "#items", label: "備品", icon: PackageIcon }] }]}
      currentHref="#items"
      title="備品"
    >
      <ListPageRecordsExample {...args} />
    </AppShell>
  ),
});
