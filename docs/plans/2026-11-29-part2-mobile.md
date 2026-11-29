# Part 2 モバイル（Expo）設計メモ

## 位置づけ

- 第 15〜17 章は未執筆。本文もテストコードも存在しない。公開前の設計メモで、記載の挙動は一度も実機で確認していない。
- 元は別リポジトリ `tester-army-e2e-tutorial` の設計書（`docs/superpowers/specs/2026-10-29-e2e-tutorial-design.md`）にあった内容で、Part 2 に関わる部分だけをここへ移した。
- 公開の条件は [overview.md](../architecture/overview.md) の「後で決めること」に従う。`@e2e-dev/mobile` の追従と執筆準備が整った段階で追加する。
- 実装前に確認すること: `@e2e-dev/mobile` の版は `tracking/release.lock.json` で未固定（`null`）。固定してから、章の挙動を実機で確かめる。

## 決定事項

| 項目 | 決定 | 理由 |
|---|---|---|
| 対象 | Expo（React Native）。iOS の後に Android | 元設計に理由の記載なし |
| config の分離 | Part 1 は `e2e.config.ts`（`web` のみ）。Part 2 は `e2e.mobile.config.ts` | `targets` を足すと全テストが全ターゲットで選択される。初学者のコードに `platforms` を書かせないため |
| 練習用アプリ | 元設計では、練習用アプリのリポジトリの `mobile/` に Expo で追加する（デプロイ対象外）。現在の Testing Sandbox リポジトリに置くかは未決 | 元設計に理由の記載なし |
| バージョン | `@e2e-dev/mobile` も `e2e`、`@e2e-dev/web` と同じく exact pin | 0.x で動きが速く、教材はこの版で動くことを保証するため |

## 章立て

| 章 | タイトル | 到達目標 | 主な docs | 必要なもの |
|---|---|---|---|---|
| 15 | モバイル環境 | Xcode と Android Studio、`npx agent-device doctor`、`@e2e-dev/mobile`、別 config の理由、設定アプリへのスモークテスト | mobile（Set up）、quickstart、reference/config | Xcode |
| 16 | デバイステスト（iOS） | Expo 開発ビルドを `appPath` で指す、`device.installApp()` を共通フィクスチャにする、ロール対応と `testID`、`device` フィクスチャ、Web との差分 | mobile、reference/mobile | Xcode |
| 17 | デバイスでの agent / キャッシュ / Android | デバイスでの `agent.act`、キャッシュの基準 `<bundle id> / <画面タイトル>`、`type_secret`、`android` ターゲットと `openTodoApp` フィクスチャ、`platforms`、CI の Mobile jobs | mobile、cache、ci、security | Xcode と Android Studio、モデル |

## 設計時点で分かっている注意点

- エンジンなしのターゲットは `app` を持てず（`INVALID_CONFIG`）、`platform` が必須になる。
- Android の expo-dev-launcher は `--initialUrl` を読まない。`device.openLink('exp+<slug>://expo-development-client/?url=...')` を使う。
- Part 1 の第 04 章にある「モバイルターゲットでは `device` / `app` / `screen` も worker スコープ」という記述は、第 16 章で実機確認してから本文と突き合わせる。

## 追従の対応

`tracking/docs-map.json` に第 15〜17 章を登録済み。`pnpm release:diff` で `docs/mobile.mdx` などが変わったとき、影響章として表示される。
