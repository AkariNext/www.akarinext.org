## ルール

- コンテンツは `src/content/` に置く（記事・お知らせは Markdown、メンバー・シリーズは JSON、タグは `tags.json`）。スキーマは `src/content.config.ts`
- スキーマを変えたら `src/lib/cms.ts` と `src/lib/cms-types.ts`、必要なら `README.md` の書き方の説明も更新すること
- 画像は `public/media/` に置き、`/media/...` で参照する

## 使用技術

- Astro（完全な静的サイト。サーバーもログインも無い）
- Storybook（UI 部品の確認）
