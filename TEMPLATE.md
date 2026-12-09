# Next.js 共通テンプレ（パイロット: pasuya）

mabu-works のバニラ静的PWAを Next.js 化するための共通土台。pasuya で実証した構成を、そのまま他サービスへ複製できる形で記録する。

## 方針

- 原則は **Next.js (App Router) + TypeScript + 静的書き出し（`output: "export"`）**。SSR は使わない（bosai のような API プロキシが要るものだけ例外）
- バニラ版の `js/*-core.js` は `lib/*.ts` に型を付けて移植し、テストの期待値は変えない
- UI は Client Component（`'use client'`）1枚から始め、画面が増えたら分割する
- CSS はバニラ版の `style.css` を `app/globals.css` にそのまま持ってくる（デザインを変えない）

## 土台ファイル（全サービス共通）

| ファイル | 役割 |
|---|---|
| `next.config.mjs` | `output: "export"` + `images.unoptimized` |
| `tsconfig.json` / `vitest.config.ts` | mabu と同一（`@/*` エイリアス、テストは `tests/**/*.test.ts`） |
| `vercel.json` | `"framework": "nextjs"` を必ず明記する（旧プロジェクト再利用時に preset が Other のままだと全ルート404になる。mabu で実績あり） |
| `app/layout.tsx` | metadata / viewport / テーマ初期化スクリプト / SW登録 |
| `lib/theme.ts` | テーマ解決。localStorage キーはサービスごとにバニラ版のものを引き継ぐ |
| `components/ServiceWorkerRegister.tsx` | `public/sw.js` を load 後に登録する共通部品（そのまま複製可） |
| `public/sw.js` | キャッシュ名は `<name>-next-v1` に刷新。殻は `./`, `./index.html`, manifest, アイコンのみ先読みし、`_next` 配下は fetch 時にランタイムキャッシュ |
| `public/manifest.webmanifest` | `start_url` は `./`（静的書き出しの入口に合わせる） |

## 移植手順（1サービスあたり）

1. バニラ版を `~/workspace/<name>-vanilla-backup-<日付>/` に保全する
2. 土台ファイルを複製し、`package.json` の name / 説明と `vercel.json` のヘッダーを差し替える
3. `js/*-core.js` → `lib/*.ts`。ロジック・文字列・閾値は変えず、型付けと ESM 化だけ
4. テストを vitest 形式に移植（期待値は不変）。`npm test` と `npm run typecheck` を通す
5. `index.html` + `app.js` → `app/page.tsx` + Client Component。Canvas・音声・ゲームループは state ではなく ref / イベントで扱う
6. `npm run build` で静的書き出しを確認し、`out/` をローカル配信して表示・SW・manifest・アイコンを実地確認する
7. 本番切替はプレビュー確認後に CLI デプロイのみ（Git連携は全プロジェクト切断済み）

## pasuya での検証結果（2026-12-02）

- テスト 19件 全通過（バニラ版テストの期待値を移植）
- 型チェック通過、静的書き出し成功（ルートは Static 判定）
- `out/` をローカル配信し、トップ / sw.js / manifest / アイコンすべて 200、本文に「パスワード生成」「生成結果」「安全性について」を確認
- 数値で見た代償: First Load JS **106 kB**（バニラ版の殻一式は約32KB）。`out/` 合計 908KB

## 意図的に変えた点（pasuya）

1. SW キャッシュ名 `pasuya-v1` → `pasuya-next-v1`（旧キャッシュは activate で削除される）
2. manifest の `start_url` を `./index.html` → `./` に変更（入口は同一）
3. 長さの数値入力でも即時再生成する（バニラ版は確定時のみ）。スライダーと同じ挙動に揃えた
4. 初回生成は hydration 後の effect で行う（バニラ版はスクリプト読み込み時）。表示結果は同じ

## 量産時の注意

- 小物ほど React 分の重量が目立つ。触る頻度が低いサービスはバニラのまま残す判断もこのテンプレとは両立する
- Next / React のメジャー更新は、このテンプレを使う全リポジトリ分まとめて当てる運用にする
