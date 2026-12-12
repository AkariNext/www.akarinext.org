# コミュニティサイト

Astro で作る、記事・お知らせ・メンバーを表示する完全静的なサイトです。
サーバーもログインも無く、コンテンツはこのリポジトリの Markdown / JSON で管理します。

## 技術スタック

- **フロントエンド**: Astro（静的ビルド）
- **コンテンツ**: `src/content/`（Astro Content Collections）
- **UI 確認**: Storybook
- **パッケージマネージャー**: pnpm

## セットアップ

Node は **22.12.0 以上**が必要です（Astro 7 の要件）。

```bash
pnpm install
pnpm dev
```

## コンテンツの書き方

スキーマは `src/content.config.ts` にあります。ファイル名（拡張子なし）が id と URL になります。

| 種類 | 置き場 | URL |
| --- | --- | --- |
| 記事 | `src/content/posts/<slug>.md` | `/posts/<slug>` |
| お知らせ | `src/content/announcements/<id>.md` | `/announcements` |
| メンバー | `src/content/members/<username>.json` | `/users/<username>` |
| シリーズ | `src/content/series/<slug>.json` | `/series/<slug>` |
| タグ | `src/content/tags.json`（`slug: { name }`） | `/tags/<slug>` |

記事の frontmatter:

```yaml
---
title: "記事タイトル"
author: yupix            # members のファイル名
published_date: "2026-11-08"
category: tech           # tech / game / misc
tags: [tech]             # tags.json のキー
series: blender          # 任意。series のファイル名
series_order: 1          # 任意
image: /media/posts/cover.png   # 任意
is_spoiler: false        # 任意。true なら本文を隠す
spoiler_warning: ""      # 任意
draft: false             # true なら本番ビルドに出ない（pnpm dev では見える）
---
```

画像は `public/media/` に置き、`/media/...` で参照します。

## デプロイ

`pnpm build` で `dist/` に静的ファイルができます。Cloudflare Pages や GitHub Pages など、
静的ホスティングにそのまま置けます。

## Traefik の自動復旧（サーバー側）

`scripts/traefik-watchdog.sh` は、停止している Traefik を起動し直すスクリプトです。

Traefik は Dokploy 管理下ですが **Swarm service ではなく単独コンテナ**で動いており、
Swarm の自己修復が効きません。さらに `restart: always` には
「明示的に `docker stop` された場合は再起動しない」という Docker の仕様があるため、
Dokploy の更新処理などで止められるとそのまま放置されます。
Traefik はサーバー上の全サイトの唯一の入口なので、止まったままだと全ドメインが 502 を返し続けます。

サーバー側に配置し、docker グループに属するユーザーの crontab で毎分実行します。

```bash
scp scripts/traefik-watchdog.sh <server>:~/bin/traefik-watchdog.sh
ssh <server> chmod +x ~/bin/traefik-watchdog.sh
crontab -e
# * * * * * /home/yupix/bin/traefik-watchdog.sh
```

正常なときは何も出力しません（毎分動くのでログを膨らませないため）。
復旧したときと失敗したときだけ `~/traefik-watchdog.log` に記録し、
`DISCORD_WEBHOOK_ALERTS` が設定されていれば Discord にも通知します。
