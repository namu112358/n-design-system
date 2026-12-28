# n-design-system

React と Tailwind CSS v4 向けのコンポーネント集です。[shadcn/ui](https://ui.shadcn.com) の設計と [Base UI](https://base-ui.com) をもとにしています。

> 準備中です。npm にはまだ公開していません。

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

テンプレートは、必ずタグを付けて取り込みます。

```sh
npx shadcn add namu112358/n-design-system/empty-state#v0.1.0
```

## テーマ

アプリ側の CSS で変数の値だけを上書きします。ダークテーマは、祖先の要素に `dark` クラスを付けると有効になります。`:root` で上書きした変数は、`.dark` でも指定してください。

```css
:root { --primary: oklch(0.45 0.2 265); }
.dark { --primary: oklch(0.8 0.12 265); }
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

リポジトリの所有者と Dependabot の PR は、検査が通ると Mergify が自動でマージします。まだマージしたくない PR は draft にしてください。外部からの PR は手動でマージします。Release Please が作るリリース用の PR も自動でマージされ、続けて npm に公開されます。

## 最初の公開

1. npm にログインし、`pnpm build && npm publish` で `0.1.0` を手元から公開する
2. 公開したコミットに `v0.1.0` のタグを付ける
3. npm のパッケージ設定で、trusted publisher にこのリポジトリの `release.yml` を登録する
4. GitHub の Settings > Actions > General で「Allow GitHub Actions to create and approve pull requests」を有効にし、Actions の変数 `NPM_PUBLISH_ENABLED` を `true` にする(ここからリリース用の PR が作られ、自動で公開される)
5. 登録から 2 日以内に、`release.yml` から次の版を公開する

Storybook の公開と VRT は、Actions のシークレット `CHROMATIC_PROJECT_TOKEN` を登録すると動きます。

## ライセンス

[MIT](LICENSE)。shadcn/ui をもとにした部分の表示は [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md) にあります。
