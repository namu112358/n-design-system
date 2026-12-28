"use client";

import { Badge, Button } from "@n-design-system/ui";
import { PlusIcon } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { ListPage } from "./list-page";
import { ListPageRecords, type RecordColumn, type RecordFilter } from "./list-page-records";

// ここから下はダミーのデータと動作。読み込みと追加、編集は、アプリのものに置き換える

type Item = {
  id: string;
  name: string;
  /** 並べ替えに使う読み */
  reading: string;
  category: string;
  owner: string;
  price: number;
  /** 点検の期限。点検しないものは null */
  checkBy: string | null;
  state: "available" | "lent" | "repair";
  place: string;
  note: string;
};

const initialItems: Item[] = [
  { id: "A-001", name: "ノートパソコン 14 型", reading: "のーとぱそこん", category: "パソコン", owner: "山田 花子", price: 168000, checkBy: "2027-03-31", state: "lent", place: "本社 3 階", note: "充電器とケースも一緒に貸し出し中" },
  { id: "A-002", name: "会議用プロジェクター", reading: "かいぎようぷろじぇくたー", category: "映像", owner: "佐藤 健", price: 92000, checkBy: "2027-01-15", state: "available", place: "本社 2 階 会議室", note: "" },
  { id: "A-003", name: "一眼レフカメラ", reading: "いちがんれふかめら", category: "映像", owner: "鈴木 葵", price: 215000, checkBy: null, state: "repair", place: "修理会社", note: "シャッターが戻らないため、12 月に修理へ出した" },
  { id: "A-004", name: "折りたたみ机", reading: "おりたたみづくえ", category: "家具", owner: "佐藤 健", price: 12800, checkBy: null, state: "available", place: "倉庫", note: "" },
  { id: "A-005", name: "デスクトップパソコン", reading: "ですくとっぷぱそこん", category: "パソコン", owner: "高橋 蓮", price: 198000, checkBy: "2027-06-30", state: "lent", place: "支社 1 階", note: "" },
];

const states = {
  available: { label: "貸し出せる", variant: "secondary" },
  lent: { label: "貸し出し中", variant: "default" },
  repair: { label: "修理中", variant: "destructive" },
} as const;

const formatDate = (date: string | null) => date?.replaceAll("-", "/") ?? "なし";

const columns: RecordColumn<Item>[] = [
  { key: "category", label: "種類", cell: ({ category }) => category },
  { key: "owner", label: "担当", cell: ({ owner }) => owner },
  {
    key: "state",
    label: "状態",
    cell: ({ state }) => <Badge variant={states[state].variant}>{states[state].label}</Badge>,
  },
  {
    key: "checkBy",
    label: "点検の期限",
    cell: ({ checkBy }) => <span className="tabular-nums">{formatDate(checkBy)}</span>,
    sortValue: ({ checkBy }) => checkBy,
  },
  {
    key: "price",
    label: "購入額",
    cell: ({ price }) => `${price.toLocaleString("ja-JP")} 円`,
    sortValue: ({ price }) => price,
    isNumeric: true,
  },
];

const filters: RecordFilter<Item>[] = [
  {
    key: "state",
    label: "状態",
    options: Object.entries(states).map(([value, { label }]) => ({ value, label })),
    matches: (item, value) => item.state === value,
  },
  {
    key: "category",
    label: "種類",
    display: "select",
    options: ["パソコン", "映像", "家具"].map((value) => ({ value, label: value })),
    matches: (item, value) => item.category === value,
  },
];

type ListPageRecordsExampleProps = {
  /** 外側の枠に見出しがあるときは省く */
  title?: string;
  onEdit?: (id: string) => void;
};

export function ListPageRecordsExample({ title, onEdit }: ListPageRecordsExampleProps) {
  const [items, setItems] = useState(initialItems);
  const [notice, setNotice] = useState<ComponentProps<typeof ListPage>["notice"]>(null);

  function add() {
    const number = String(items.length + 1).padStart(3, "0");
    const item: Item = {
      id: `A-${number}`,
      name: "新しい備品",
      reading: "あたらしいびひん",
      category: "家具",
      owner: "山田 花子",
      price: 0,
      checkBy: null,
      state: "available",
      place: "倉庫",
      note: "",
    };
    setItems([item, ...items]);
    setNotice({ tone: "success", text: `「${item.name}」を追加しました。` });
  }

  return (
    <ListPage
      title={title}
      action={
        <Button onClick={add}>
          <PlusIcon />
          備品を追加
        </Button>
      }
      notice={notice}
      status="ready"
      onRetry={() => {}}
      isEmpty={items.length === 0}
      emptyText="備品はまだありません。"
    >
      <ListPageRecords
        label="備品の一覧"
        rows={items}
        getRowId={({ id }) => id}
        name={{ key: "name", label: "名前", cell: ({ name }) => name, sortValue: ({ reading }) => reading }}
        columns={columns}
        filters={filters}
        getSearchText={({ id, name, reading, owner }) => [id, name, reading, owner].join(" ")}
        searchLabel="名前、番号、担当で検索"
        renderDetail={(item) => <ItemDetail item={item} onEdit={() => onEdit?.(item.id)} />}
      />
    </ListPage>
  );
}

function ItemDetail({ item, onEdit }: { item: Item; onEdit: () => void }) {
  const details = [
    ["番号", item.id],
    ["置き場所", item.place],
    ["メモ", item.note || "なし"],
  ];
  return (
    <div className="flex flex-col items-start gap-4">
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
        {details.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-muted-foreground">{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" size="sm" aria-label={`「${item.name}」を編集`} onClick={onEdit}>
        編集
      </Button>
    </div>
  );
}
