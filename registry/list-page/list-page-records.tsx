"use client";

import {
  Button,
  cn,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  NativeSelect,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  ToggleGroup,
  ToggleGroupItem,
} from "@n-design-system/ui";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, ChevronRightIcon, SearchIcon } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

type SortValue = string | number | null;
type Sort = { key: string; descending: boolean };

export type RecordColumn<Row> = {
  key: string;
  label: string;
  cell: (row: Row) => ReactNode;
  /** 渡すと、この列で並べ替えられる。漢字の名前は読みを、日付は「2026-12-28」の形で返す。null と空の文字は最後に並ぶ */
  sortValue?: (row: Row) => SortValue;
  /** 金額や件数の列。幅が広いときに右へそろえる */
  isNumeric?: boolean;
};

export type RecordFilter<Row> = {
  key: string;
  label: string;
  /** 選択肢。先頭に「すべて」が付く */
  options: { value: string; label: string }[];
  matches: (row: Row, value: string) => boolean;
  /** 選択肢が多いときは select にする */
  display?: "toggle" | "select";
};

type ListPageRecordsProps<Row> = {
  /** 表の名前。読み上げに使う */
  label: string;
  rows: Row[];
  getRowId: (row: Row) => string;
  /** 行の名前。1 列目に出て、詳細があるときは押すと開く */
  name: Omit<RecordColumn<Row>, "cell" | "isNumeric"> & { cell: (row: Row) => string };
  columns: RecordColumn<Row>[];
  /** 行を開いたときに出す内容 */
  renderDetail?: (row: Row) => ReactNode;
  /** 渡すと検索欄が出る。検索の対象にする文字を返す */
  getSearchText?: (row: Row) => string;
  searchLabel?: string;
  filters?: RecordFilter<Row>[];
  defaultSort?: Sort;
};

/**
 * 絞り込み、並べ替え、行の詳細が付いた表。ListPage の中に置く。
 * 置いた場所の幅が狭いときは、1 行を 1 枚のカードにして縦に並べる
 */
export function ListPageRecords<Row>({
  label,
  rows,
  getRowId,
  name,
  columns,
  renderDetail,
  getSearchText,
  searchLabel = "検索",
  filters = [],
  defaultSort,
}: ListPageRecordsProps<Row>) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [sort, setSort] = useState(defaultSort);
  const conditionsRef = useRef<HTMLDivElement>(null);

  const sortable = [name, ...columns].filter(({ sortValue }) => sortValue);
  const filtered = rows.filter(
    (row) =>
      matchesQuery(getSearchText?.(row) ?? "", query) &&
      filters.every(({ key, matches }) => !selected[key] || matches(row, selected[key])),
  );
  const visible = sortRows(filtered, sortable.find(({ key }) => key === sort?.key)?.sortValue, sort?.descending);

  function clearConditions() {
    setQuery("");
    setSelected({});
    // 押したボタンは消えるので、フォーカスを条件の欄に移す
    conditionsRef.current?.focus();
  }

  return (
    <div className="@container flex flex-col gap-3">
      <div
        ref={conditionsRef}
        role="group"
        aria-label="表示の条件"
        tabIndex={-1}
        className="flex flex-wrap items-center gap-2 outline-none"
      >
        {getSearchText && (
          <InputGroup className="@2xl:w-64">
            <InputGroupAddon>
              <SearchIcon aria-hidden />
            </InputGroupAddon>
            <InputGroupInput
              type="search"
              aria-label={searchLabel}
              placeholder={searchLabel}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </InputGroup>
        )}
        {filters.map((filter) => (
          <FilterControl
            key={filter.key}
            filter={filter}
            value={selected[filter.key] ?? ""}
            onChange={(value) => setSelected({ ...selected, [filter.key]: value })}
          />
        ))}
        {/* カードのときは列の見出しがないので、並べ替えをここで選ぶ */}
        {sortable.length > 0 && (
          <SortSelect columns={sortable} sort={sort} isOptional={!defaultSort} onChange={setSort} />
        )}
        <p role="status" className="text-muted-foreground ml-auto text-sm tabular-nums">
          {visible.length === rows.length ? `${rows.length} 件` : `${rows.length} 件中 ${visible.length} 件`}
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-12 text-sm">
          <p className="text-muted-foreground">条件に合うものはありません。</p>
          <Button variant="outline" onClick={clearConditions}>
            条件を消す
          </Button>
        </div>
      ) : (
        <RecordTable
          label={label}
          rows={visible}
          getRowId={getRowId}
          name={name}
          columns={columns}
          renderDetail={renderDetail}
          sort={sort}
          onSortChange={setSort}
        />
      )}
    </div>
  );
}

// ToggleGroup は、空の文字を値にできない
const ALL = "__all";

type FilterControlProps<Row> = { filter: RecordFilter<Row>; value: string; onChange: (value: string) => void };

function FilterControl<Row>({ filter, value, onChange }: FilterControlProps<Row>) {
  if (filter.display === "select") {
    return (
      <NativeSelect aria-label={filter.label} value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{filter.label}: すべて</option>
        {filter.options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </NativeSelect>
    );
  }
  return (
    <ToggleGroup
      aria-label={filter.label}
      variant="outline"
      spacing={1}
      className="flex-wrap"
      value={[value || ALL]}
      // 選んでいるものをもう一度押したときも、「すべて」に戻す
      onValueChange={([next = ALL]) => onChange(next === ALL ? "" : next)}
    >
      <ToggleGroupItem value={ALL}>すべて</ToggleGroupItem>
      {filter.options.map((option) => (
        <ToggleGroupItem key={option.value} value={option.value}>
          {option.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}

type SortSelectProps = {
  columns: { key: string; label: string }[];
  sort?: Sort;
  isOptional: boolean;
  onChange: (sort?: Sort) => void;
};

function SortSelect({ columns, sort, isOptional, onChange }: SortSelectProps) {
  return (
    <NativeSelect
      className="@2xl:hidden"
      aria-label="並べ替え"
      value={sort ? sortToValue(sort) : ""}
      onChange={(event) => onChange(valueToSort(event.target.value))}
    >
      {isOptional && <option value="">並べ替えなし</option>}
      {columns.flatMap(({ key, label }) => [
        <option key={`${key}-asc`} value={sortToValue({ key, descending: false })}>
          {label}(昇順)
        </option>,
        <option key={`${key}-desc`} value={sortToValue({ key, descending: true })}>
          {label}(降順)
        </option>,
      ])}
    </NativeSelect>
  );
}

type RecordTableProps<Row> = Pick<
  ListPageRecordsProps<Row>,
  "label" | "rows" | "getRowId" | "name" | "columns" | "renderDetail"
> & { sort?: Sort; onSortChange: (sort: Sort) => void };

function RecordTable<Row>({
  label,
  rows,
  getRowId,
  name,
  columns,
  renderDetail,
  sort,
  onSortChange,
}: RecordTableProps<Row>) {
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(new Set());

  function toggleSort(key: string) {
    onSortChange({ key, descending: sort?.key === key && !sort.descending });
  }

  function toggleOpen(id: string) {
    const next = new Set(openIds);
    if (!next.delete(id)) next.add(id);
    setOpenIds(next);
  }

  return (
    // display を変えると表として読み上げられなくなるので、role を明示する
    <Table role="table" aria-label={label} className="block @2xl:table">
      <TableHeader role="rowgroup" className="hidden @2xl:table-header-group">
        <TableRow role="row">
          {[name, ...columns].map((column) => (
            <ColumnHead
              key={column.key}
              column={column}
              sort={sort?.key === column.key ? sort : undefined}
              onSort={() => toggleSort(column.key)}
            />
          ))}
        </TableRow>
      </TableHeader>
      {rows.map((row) => {
        const id = getRowId(row);
        return (
          <RecordRow
            key={id}
            name={name.cell(row)}
            cells={columns.map((column) => ({ ...column, content: column.cell(row) }))}
            isOpen={openIds.has(id)}
            renderDetail={renderDetail && (() => renderDetail(row))}
            onToggle={() => toggleOpen(id)}
          />
        );
      })}
    </Table>
  );
}

const sortIcons = { ascending: ArrowUpIcon, descending: ArrowDownIcon };

type ColumnHeadProps = {
  column: { label: string; sortValue?: unknown; isNumeric?: boolean };
  sort?: Sort;
  onSort: () => void;
};

function ColumnHead({ column: { label, sortValue, isNumeric }, sort, onSort }: ColumnHeadProps) {
  const align = isNumeric && "text-right";
  if (!sortValue) {
    return (
      <TableHead role="columnheader" className={cn(align)}>
        {label}
      </TableHead>
    );
  }
  const direction = sort && (sort.descending ? "descending" : "ascending");
  const Icon = direction ? sortIcons[direction] : ArrowUpDownIcon;
  return (
    <TableHead
      role="columnheader"
      aria-sort={direction}
      className={cn(align)}
    >
      <Button variant="ghost" size="sm" className={cn("text-sm", isNumeric ? "-mr-2 pr-2" : "-ml-2 pl-2")} onClick={onSort}>
        {label}
        <Icon aria-hidden className={cn(!sort && "text-muted-foreground")} />
      </Button>
    </TableHead>
  );
}

type RecordRowProps = {
  name: string;
  cells: { key: string; label: string; isNumeric?: boolean; content: ReactNode }[];
  isOpen: boolean;
  renderDetail?: () => ReactNode;
  onToggle: () => void;
};

/** 行と詳細を 1 つの tbody にまとめ、カードのときは tbody がカードの枠になる */
function RecordRow({ name, cells, isOpen, renderDetail, onToggle }: RecordRowProps) {
  const detailId = useId();

  return (
    <TableBody
      role="rowgroup"
      className="mb-3 block rounded-lg border last:mb-0 @2xl:table-row-group @2xl:rounded-none @2xl:border-0 @2xl:border-b"
    >
      <TableRow role="row" className="block border-0 p-2 @2xl:table-row">
        <TableCell
          role="rowheader"
          className="block font-medium wrap-anywhere whitespace-normal @2xl:table-cell @2xl:min-w-40"
        >
          {renderDetail ? (
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={isOpen ? detailId : undefined}
              onClick={onToggle}
              className="focus-visible:ring-ring/50 flex w-full items-start gap-1.5 rounded-sm text-left outline-none hover:underline focus-visible:ring-3"
            >
              <ChevronRightIcon
                aria-hidden
                className={cn(
                  "text-muted-foreground mt-0.5 size-4 shrink-0 transition-transform motion-reduce:transition-none",
                  isOpen && "rotate-90",
                )}
              />
              {name}
            </button>
          ) : (
            name
          )}
        </TableCell>
        {cells.map(({ key, label, isNumeric, content }) => (
          <TableCell
            key={key}
            role="cell"
            className={cn(
              "flex gap-3 py-1 wrap-anywhere whitespace-normal @2xl:table-cell @2xl:py-2 @2xl:whitespace-nowrap",
              isNumeric && "tabular-nums @2xl:text-right",
            )}
          >
            <span className="text-muted-foreground w-24 shrink-0 @2xl:hidden">{label}</span>
            {content}
          </TableCell>
        ))}
      </TableRow>
      {isOpen && (
        <TableRow role="row" id={detailId} className="block border-0 hover:bg-transparent @2xl:table-row">
          <TableCell
            role="cell"
            colSpan={cells.length + 1}
            className="block border-t p-4 whitespace-normal @2xl:table-cell @2xl:border-t-0 @2xl:pl-8"
          >
            {renderDetail?.()}
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  );
}

/** 全角と半角、大文字と小文字を区別しない。空白で区切った語は、すべて含むものだけを残す */
function matchesQuery(text: string, query: string) {
  const target = normalize(text);
  return normalize(query)
    .split(/\s+/)
    .every((word) => target.includes(word));
}

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase();
}

function sortRows<Row>(rows: Row[], sortValue?: (row: Row) => SortValue, descending = false) {
  if (!sortValue) return rows;
  return rows.toSorted((rowA, rowB) => {
    const a = sortValue(rowA);
    const b = sortValue(rowB);
    if (isEmpty(a) || isEmpty(b)) return Number(isEmpty(a)) - Number(isEmpty(b));
    const order = typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b), "ja");
    return descending ? -order : order;
  });
}

function isEmpty(value: SortValue) {
  return value === null || value === "";
}

function sortToValue({ key, descending }: Sort) {
  return `${descending ? "-" : "+"}${key}`;
}

function valueToSort(value: string): Sort | undefined {
  return value ? { key: value.slice(1), descending: value.startsWith("-") } : undefined;
}
