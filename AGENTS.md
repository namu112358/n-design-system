# AGENTS.md

shadcn/ui と Base UI をもとにした React の部品集です。部品は npm の `@n-design-system/ui`、テンプレートは shadcn の registry で配ります。使い方は [README.md](README.md) にあります。

## コマンド

```sh
pnpm install --frozen-lockfile
pnpm exec playwright install chromium   # 検査に使うブラウザ。Claude Code のクラウドの環境には入っているので流さない
pnpm verify      # CI の check と同じ検査。PR を出す前に通す
pnpm typecheck   # 型だけ
pnpm test        # Story の動作とアクセシビリティ(axe)の検査。Chromium で流れる
```

## 動かし方

`pnpm storybook --ci` で、`http://localhost:6006` にカタログが開きます。ログイン・環境変数・外のサービスは要りません。

- 1 つの Story だけを開く: `http://localhost:6006/iframe.html?id=<Story の ID>&viewMode=story`。ID は `http://localhost:6006/index.json` にあります。
- ダークテーマで開く: 上の URL に `&globals=theme:dark` を足します。
- 変更前と変更後を並べるときは、`-p` でポートを分けます。

## 置き場

| 場所 | 置くもの |
| --- | --- |
| `src/components/` | npm で配る部品と、隣に置く Story(`*.stories.tsx`)。公開するものは `src/index.ts` から出す |
| `src/styles/styles.css` | 色などの変数 |
| `registry/<名前>/`・`registry.json` | shadcn の registry で配るテンプレート |
| `examples/vite-app/` | 配ったものが使えるかを確かめるアプリ。`src/components/` は複製なので直さない |

## PR の作り方

人と進めるセッションやスレッドで作る PR も、Software Factory の bot の名前で作ります。自分の名前の PR は、所有者が Approve できないためです。

- スキル `factory-pull:open-pull` があれば、そのとおりに作ります。本文は [ひな形](.github/pull_request_template.md) に沿わせます。
- 無ければ `gh` で作り、bot の名前でないことを頼んだ人に伝えます。
- 本文に「区分」の行を書きます。[classify.md](https://github.com/namu112358/factory-orchestrator/blob/main/docs/jobs/classify.md) の「流れ」に従い、変更を書いていないサブエージェントに決めさせます。行が無い PR は、所有者の Approve を待ちます。
- 検査と Pullfrog のレビューが通ったら Ready にします。区分が「守りを弱める」「リスクが高い」のほかなら、そのまま自動でマージされ、npm の公開まで進みます。先に見てほしいと頼まれた PR には、作ったらすぐラベル `hold` を付けます。draft のままにしても、Factory が Ready にすることがあるためです。
- ラベル `hold` は、マージを止める印です。頼んだ人がよいと言うまで外しません。

Factory の Routine は、この節でなく自分の手順書に従います。

## 決まり

- PR のタイトルは `feat:`・`fix:` などの Conventional Commits の形にします。scope は要りません。そのまま変更履歴の 1 行になるので、使う人に分かる日本語で書きます。
- `main` に入ると、リリース用の PR を経て npm に自動で公開されます。公開した版は取り消せないものとして扱います。
- 見た目が変わる PR には、ライトとダークの、変更前と変更後の画像を付けます。
- 部品やテンプレートを足す・変えるときは、Story も足す・直します。操作は `play` で確かめます。アクセシビリティの違反は、検査を外さずに直します。
- 色は `src/styles/styles.css` の変数だけを使います。
- `package.json` の `version`・`CHANGELOG.md`・`.release-please-manifest.json`・`registry.json` と README の版の番号は、Release Please が書きます。手で直しません。例外は `registry.json` に新しく足す項目で、`@n-design-system/ui@<版>` を `package.json` の版に合わせて書きます。
- 公開のリポジトリです。社名・個人の情報・秘密の値を、コード・Story・Issue・PR に書きません。
- `.github/`・`.mergify.yml` は、頼まれたときだけ変えます。
