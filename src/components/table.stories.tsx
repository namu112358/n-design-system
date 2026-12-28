import { expect } from "storybook/test";

import preview from "../../.storybook/preview.js";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "./table.js";

const meta = preview.meta({ title: "Components/Table", component: Table, tags: ["autodocs"] });

export default meta;

const invoices = [
  { id: "INV-001", status: "支払い済み", amount: "¥120,000" },
  { id: "INV-002", status: "未払い", amount: "¥48,000" },
];

export const Default = meta.story({
  parameters: { chromatic: { disableSnapshot: false } },
  render: () => (
    <Table>
      <TableCaption>最近の請求書</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead>番号</TableHead>
          <TableHead>状態</TableHead>
          <TableHead className="text-right">金額</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {invoices.map(({ id, status, amount }) => (
          <TableRow key={id}>
            <TableCell>{id}</TableCell>
            <TableCell>{status}</TableCell>
            <TableCell className="text-right tabular-nums">{amount}</TableCell>
          </TableRow>
        ))}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={2}>合計</TableCell>
          <TableCell className="text-right tabular-nums">¥168,000</TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("table", { name: "最近の請求書" })).toBeVisible();
    await expect(canvas.getAllByRole("columnheader")).toHaveLength(3);
  },
});
