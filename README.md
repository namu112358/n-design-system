# n-design-system

React と Tailwind CSS v4 向けのコンポーネント集です。[shadcn/ui](https://ui.shadcn.com) の設計と [Base UI](https://base-ui.com) をもとにしています。

## 配布の分け方

| 対象 | 配布方法 | 置き場所 |
| --- | --- | --- |
| 統一して使うコンポーネント | npm (`@n-design-system/ui`) | `src/` |
| コピーして自由に変えるテンプレート | GitHub Registry | `registry/` |

## 使い方

```sh
npm install @n-design-system/ui
```

CSS では Tailwind の次に 1 行読み込みます。

```css
@import "tailwindcss";
@import "@n-design-system/ui/styles.css";
```

```tsx
import { Button } from "@n-design-system/ui";

<Button variant="outline">保存する</Button>;
```

### サイドバーのメニューを 2 段にする

```tsx
<SidebarContent>
  {/* 見出しを押すと、まとまりごと開閉する */}
  <SidebarGroupCollapsible label="ワークスペース">
    <SidebarMenu>
      {/* 親の項目を押すと、子の項目が開く */}
      <SidebarMenuCollapsible icon={<SettingsIcon />} label="設定" isActive>
        <SidebarMenuSubItem>
          <SidebarMenuSubButton href="/settings/members" isActive aria-current="page">
            メンバー
          </SidebarMenuSubButton>
        </SidebarMenuSubItem>
      </SidebarMenuCollapsible>
    </SidebarMenu>
  </SidebarGroupCollapsible>
</SidebarContent>
```

- `SidebarMenuCollapsible` の `isActive` には、いまいる画面が子の中にあるかを渡します。`true` なら最初から開き、閉じている間は親の項目に色が付きます。
- `<Sidebar collapsible="icon">` をアイコンだけに畳むと、子の項目は、親のアイコンを押したときに横に出ます。見出しは隠れるので、閉じたまとまりの項目も表示します。
- 開閉の状態を保存したいときは、`open` と `onOpenChange` を渡します。

### テンプレートを取り込む

テンプレートは、必ずタグを付けて取り込みます。

<!-- x-release-please-start-version -->
```sh
npx shadcn add namu112358/n-design-system/empty-state#0.13.0
```
<!-- x-release-please-end -->

`0.3.0` 以前のタグには `v` が付きます(例: `v0.3.0`)。

| テンプレート | 内容 |
| --- | --- |
| `empty-state` | データがまだないときの画面 |
| `ai-workspace` | サイドバー(メニューと AI チャットの履歴)、ヘッダー、チャット欄、アプリ画面を並べた SaaS の画面。チャット欄は左右の入れ替え、開閉、幅の変更ができる |
| `app-shell` | サイドバーのメニューとヘッダーを付けた管理画面の枠。中に `form-page`、`settings-page`、`list-page` を置ける |
| `form-page` | 項目の多い入力画面。節の一覧と入力の進み具合を出し、未入力の項目だけに絞り込める。途中でも保存できる |
| `chat-form` | AI チャットと入力画面の連動。チャットの答えが入力画面の欄に入り、入力画面で入れた項目はチャットに伝わって質問を飛ばす。チャットの幅に収まらない表は、ポップアップで大きく開ける。`ai-workspace` と `form-page` のファイルも一緒に入る |
| `settings-page` | 節ごとに入力欄と保存ボタンを並べた設定画面。変更できない人には、項目名と値だけを見せられる |
| `list-page` | 見出し、追加ボタン、表を並べた一覧画面。読み込み中、0 件、読み込みの失敗の表示と、削除の前の確認が付く。項目の多い台帳には、検索、絞り込み、並べ替え、行を開いて見る詳細が付いた `ListPageRecords` を中に置く(手本は `ListPageRecordsExample`)。幅が狭いと、1 行が 1 枚のカードになる |
| `next-steps` | ホームに置く案内。使い始めの準備(済みの数が出て、終わったら閉じる)と、使っている間の「次にやること」の両方に使える |

画面のテンプレートは、名前に `Example` が付くもの(`AiWorkspaceExample` など)を表示すると、ダミーのデータで動きます。通信や保存は、`-example.tsx` のファイルを手本にアプリ側でつないでください。`app-shell` や `ai-workspace` の中に置くときは、画面名がヘッダーに出るので、`form-page`、`settings-page`、`list-page` の `title` を省きます。

### チャットと入力画面を連動させる

`chat-form` の `useChatForm` に、`form-page` と同じ項目の定義と、AI の返答を受け取る関数 `reply` を渡します。見本の `reply` は決まった文を返すので、AI の呼び出しに置き換えてください。

```tsx
const form = useChatForm({
  fields,
  greeting: "質問に答えながら入れていきます。",
  check, // 値の間違いをキーごとに返す。間違いのある値は、AI の返答からは入らない
  reply: async (text, { field, values }) => ({
    text: "前回の申込から入れました。", // チャットに出す文
    values: { company: "青葉商事株式会社" }, // 入力画面に入れる値。聞いていない項目にも入れられる
    source: "前回の申込", // 欄に「前回の申込から」と出す
  }),
});
```

### コンポーネントを増やすとき

いまは、テンプレートで使う Button、Sidebar、InputGroup、Bubble、DropdownMenu、Field、Input、NumberInput、Textarea、NativeSelect、Checkbox、RadioGroup、Progress、Notice、Table、Badge、Dialog、ConfirmDialog、Accordion、Tabs と、ToggleGroup だけを公開しています。ほかの shadcn/ui のコンポーネントは、必要になったときに `src/components/` へ足し、`src/index.ts` から公開します。Tooltip や Sheet などは、上の部品が内部で使うだけなので公開していません。

## テーマ

アプリ側の CSS で変数の値だけを上書きします。ダークテーマは、`html` に `dark` クラスを付けると有効になります。メニューなどは `body` の直下に表示されるので、内側の要素に付けると、そこだけライトテーマのままになります。`:root` で上書きした変数は、`.dark` でも指定してください。

```css
:root { --primary: oklch(0.43 0.11 155); }
.dark { --primary: oklch(0.8 0.15 155); }
```

使える変数は [`src/styles/styles.css`](src/styles/styles.css) にあります。

## 開発

```sh
pnpm install
pnpm storybook   # カタログ
pnpm test        # Story の動作とアクセシビリティの検査
pnpm build
pnpm verify      # CI と同じ検査をまとめて実行
```

PR のタイトルは Conventional Commits の形式(`feat:`、`fix:` など)にし、squash merge します。Release Please がタイトルから版と変更履歴を作ります。

リポジトリの所有者と Dependabot の PR は、検査が通ると Mergify が自動でマージします。Software Factory の bot が作った PR は、検査と Pullfrog のレビューが通ると自動でマージします。守りを弱めるものとリスクの高いものだけ、所有者の Approve を待ちます。まだマージしたくない PR には、ラベル `hold` を付けてください。外部からの PR は手動でマージします。Release Please が作るリリース用の PR も自動でマージされ、続けて npm に公開されます。

## リリース

`main` にマージすると、Release Please がリリース用の PR を作ります。この PR は自動でマージされ、GitHub Release の作成と npm への公開まで Actions が行います。

npm の trusted publishing は、パッケージができてからでないと設定できません。最初の版だけは次の流れで公開します。

1. npm で、`@n-design-system` に対する権限が「承認待ちの登録のみ」(read-write-stage-only)のトークンを作り、Actions のシークレット `NPM_STAGE_TOKEN` に登録する
2. Actions が `0.1.0` を承認待ちとして登録したら、npm 上で承認する
3. npm のパッケージ設定で、trusted publisher にこのリポジトリの `release.yml` を登録し、`npm publish` を許可する
4. `NPM_STAGE_TOKEN` を削除する。以後はトークンなしで自動公開される

Storybook の公開と VRT は Chromatic で行います。無料枠は月 5,000 枚なので、撮影は既定で無効にし、残したい Story だけ `parameters: { chromatic: { disableSnapshot: false } }` で有効にします。シークレット `CHROMATIC_PROJECT_TOKEN` が必要です。

## ライセンス

[MIT](LICENSE)。shadcn/ui をもとにした部分の表示は [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) にあります。
