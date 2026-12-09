# 📜 更新履歴

更新履歴はこのファイルに記録します。

## v1.1.1（2026-12-09）

### 変更

- ディレクトリ構造を役割別に整理: CSS を `css/`、JavaScript を `js/` へ集約（`sw.js` はスコープの都合でルートに維持）。参照・Service Worker・テストを追随させ、SW キャッシュ名を `pasuya-v3` に更新。
- コード整形基準を Prettier（デフォルト設定）に統一し、全コードファイルに適用。

## v1.1.0（2026-12-09）

### 変更

- HTML / CSS / JS を基礎から再設計（セマンティック HTML、CSS の層構成、共通土台 `common.js` への集約、テーマアイコンを絵文字から SVG へ変更、フッターをブランド＋説明＋ナビ構成に統一）。機能・文言・生成仕様は v1.0.0 と同一。
- ライトテーマのアクセント色を濃くし、両テーマで文字コントラスト 4.5:1 以上を確保。
- Service Worker のキャッシュ名を `pasuya-v2` に更新し、`common.js` をプリキャッシュ対象に追加。
- セキュリティヘッダー（nosniff / Referrer-Policy / X-Frame-Options）を `vercel.json` で全パスに適用。

## v1.0.0（2026-11-28）

### 追加

- 単体テスト（`tests/`）と CI のテストステップを追加。生成ロジックを DOM 非依存の `js/password-core.js` に分離し、文字セットの内容・棄却サンプリング・生成の不変条件・エントロピーと強さラベルの境界をテストで固定した。

### 変更

- リポジトリを同名で作り直し、バージョンを 1.0.0 にリセット（旧 Web 版は日付管理）。機能・仕様は旧実装と同一（パリティの詳細は DESIGN.md）。
- Service Worker のキャッシュ名を `pasuya-v1` に変更（旧実装のコードは `pasuya-v2`）。
- Windows 版 exe を GitHub Release に添付する配布をやめ、ビルド手順（`windows/build.bat` / `build.sh`）での入手に統一した（全リポジトリ統一のノートのみ方針）。
- 開発手順を統一フロー（Issue → ブランチ → PR → CI → Rebase and merge）に合わせ、Issue / PR テンプレートと CONTRIBUTING.md を配置した。
