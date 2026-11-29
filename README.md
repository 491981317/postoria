# ECard 电子名片

```
apps/mobile          Expo + TypeScript + expo-router（iOS App）
apps/web             Next.js + TypeScript（名片分享页 /c/[id]）
supabase/migrations  数据库迁移 SQL（尚未连接线上）
```

两个 app 各自独立安装依赖（不是 npm workspaces），避免 Metro 与 Next 的依赖提升冲突。

## 首次安装

```
cd apps/mobile && npm install
cd apps/web && npm install
```

## 开发

- App：`npm run mobile`，用 iPhone 上的 Expo Go 扫描终端里的二维码
- App 网页版（快速调试，不能代替真机）：`cd apps/mobile && npm run web`，打开 http://localhost:8081
- 网页：`npm run web`，打开 http://localhost:3000
- 类型检查：`npm run typecheck`

## 环境变量

复制 `apps/mobile/.env.example`、`apps/web/.env.example` 为 `.env.local` 再填写。`.env*` 不会提交到 git。

## 数据库

`supabase/migrations/20261129000000_init.sql`：

- `cards.id` 由服务端生成 12 位随机 base62，插入时忽略客户端传值，更新时禁止修改
- 表级 RLS：名片仅本人可读写；公开名片只能通过 `get_public_card(id)` 按 id 读取，无法列出
- `saved_cards` 仅本人可读写，且只能收藏公开名片或自己的名片；名片夹用 `list_my_saved_cards()`

## 现状

- 全部使用本地假数据（`apps/mobile/src/data/mockCards.ts`、`apps/web/lib/cards.ts`）
- 字段类型定义在两个 app 中各有一份（`src/types/card.ts`、`lib/types.ts`），修改时需同步
- iOS bundleIdentifier 目前是占位的 `com.example.ecard`，EAS 打包前需改成自己的
