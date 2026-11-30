# Agent Context

**e2e Zero to Hero**（`rymetry/e2e-zero-to-hero`）は、e2e inc. が提供するエージェント型 E2E テストフレームワーク `e2e`（`e2e@0.25.0` / `@e2e-dev/web@0.17.0` 基準）をゼロから実務レベルまで学べる日本語ハンズオンサイトです。Astro（完全 SSG）+ Tailwind CSS v4 + Pagefind で構築し、Cloudflare Workers Static Assets へ配信します。

## コマンド

- Dev: `pnpm dev`（`astro dev`）
- Build: `pnpm build`（`astro build && pagefind --site dist`）
- Preview (Workers ローカル): `pnpm preview`（`wrangler dev`）
- Deploy (手動): `pnpm cf:deploy`（`wrangler deploy`）
- Check (型・Astro・Biome): `pnpm check`（`astro check && biome check .`）
- Test (Vitest 5): `pnpm test`（`vitest run`）
- Mutation: `pnpm mutate`（`mutator --since origin/main`）
- Release diff (上流 `e2e-inc/e2e` 差分確認): `pnpm release:diff`（ロック更新は `pnpm release:diff -- --update <tag>`）

## ルール

### 文章

- ドキュメント、コメント、返答は日本語で書く。識別子とテスト名は英語にする。
- 冗長にしない。人が読みやすく、AI が判断に迷わない粒度にとどめる。
- 検証結果には確認できた根拠を添える。未確認の点は未確認と明記する。
- サイトの文章（章の本文・表・箇条書き、ページと UI の文言）は、読者の隣で教えるような柔らかい「です・ます」調で書く。
  - 大げさな表現（「革命的な」「魔法のような」「劇的に」「非常に重要」「不可欠」など）を使わない。
  - 翻訳調・定型句（「いかがでしたでしょうか」「〜の世界へようこそ」「さあ、始めましょう！」「結論から言うと」、締めの「最後に」など）を使わない。
  - 絵文字は使わない。すべての箇条書きを「太字: 説明」にそろえるような機械的な書式にしない。
  - 同じ語尾を 3 回以上続けない（「〜です」「〜ます」「〜してください」などで変化をつける）。
- サイト生成 HTML・`<title>`・UI コピーには em ダッシュ（`—`）およびスペース付き en ダッシュ（` – `）を使わない。MDX の見出しは Setext 形式（`=======`）を禁止し ATX 見出し（`##`, `###`）のみを使う。

### コーディング

- 実装は [ponytail](https://github.com/DietrichGebert/ponytail) に従う。プラグインがない環境でも次は守る。
  - 変更が届く範囲(呼び出し元・テスト・設定)を先に洗い出す。
  - 既存の部品、標準機能、導入済みの依存、最小限の新しいコードの順に選ぶ。頼まれていない機能・抽象化・依存は足さない。
  - 検証、データの保護、セキュリティ、アクセシビリティは削らない。
- 構成の正本は [docs/architecture/overview.md](docs/architecture/overview.md)。最初の土台を作る前、新しい種類の I/O(DB・外部 API・LLM など)を足す前、構造を変える前に `deciding-architecture` スキルを読む。overview.md の層と入口に反しないと実装できないときは、勝手に変えずに相談する。
- 命名は、名前から役割が分かるようにし、言語とフレームワークの慣習に従う。製品名・人名・チケット番号などの固有名詞を避け、内容や役割で名付ける。
- コメントには、コードから読み取れない理由だけを簡潔に書く。Issue 番号や変更の経緯は書かない(コミットと PR に書く)。
- テストコードを書く・直す前に `writing-tests` スキルを読む。条件の反転、境界値のずれ、処理の削除といった変異が入ったら失敗するテストにする。変異テストの実行は `mutator`、生き残った変異への対応は `mutation-test-loop` スキルに従う。

### 作業の進め方

- `main` へ直接 push しない。変更は PR 経由で反映する。コミットの書き方は [CONTRIBUTING.md](CONTRIBUTING.md) に従う。
- 完了を報告する前にテストと lint を実行し、結果を示す。
- PR を作る前に `ponytail-review` でセルフレビューする。
- 「レビューして」と依頼されたら `change-review` スキルに従う。

### 安全

- Secrets やローカル環境固有の状態をコミットしない。`.env` などの実ファイルは読まず、設定名は `.env.example` で確認する。
- `main` への force push は禁止(hook でブロックされる)。
- コンフリクトマーカーを残したまま作業を終えない(hook で検出される)。

## 構成

- スキルの正本は `.agents/skills/`、hook の正本は `.agents/hooks/` に置く。
- サイト構成の詳細は [docs/architecture/overview.md](docs/architecture/overview.md) と [README.md](README.md) を参照する。
