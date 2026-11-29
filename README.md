# ECard 电子名片

面向美国用户：界面为美式英文（文案集中在 `apps/mobile/src/lib/strings.ts`），电话按 (555) 123-4567 显示，字段优先 LinkedIn / Instagram / X，地址点开用 Apple 地图。

```
apps/mobile          Expo + TypeScript + expo-router（iOS App）
apps/web             Next.js + TypeScript（名片分享页 /c/[id] 与 vCard 下载）
supabase/migrations  数据库迁移 SQL
```

两个 app 各自独立安装依赖（不是 npm workspaces），避免 Metro 与 Next 的依赖提升冲突。

## 首次安装

```
cd apps/mobile && npm install
cd apps/web && npm install
```

## 连接 Supabase

1. 在 Supabase 后台的 SQL Editor 里按文件名顺序执行 `supabase/migrations/` 下的所有 SQL。
2. Authentication → Emails → Templates → **Magic Link**：在邮件正文里加入 `{{ .Token }}`，用户才会收到 6 位验证码（否则只有链接）。
3. 复制 `apps/mobile/.env.example`、`apps/web/.env.example` 为 `.env.local`，填入 Project URL 和 **publishable key**。
   - 绝不要填 secret / service_role key。
   - `.env*` 不会提交到 git。
4. Supabase 自带的邮件服务每小时只能发很少几封，正式上线前要在 Authentication → SMTP 配置自己的邮件服务。

## 开发

- App：`npm run mobile`，用 iPhone 上的 Expo Go 扫描终端里的二维码
- App 网页版（快速调试，不能代替真机）：`cd apps/mobile && npm run web`，打开 http://localhost:8081
- 网页：`npm run web`，打开 http://localhost:3000
- 类型检查：`npm run typecheck`

## 数据库

- `cards.id` 由服务端生成 12 位随机 base62，插入时忽略客户端传值，更新时禁止修改
- 表级 RLS：名片仅本人可读写；公开名片只能通过 `get_public_card(id)` 按 id 读取，无法列出
- `saved_cards` 仅本人可读写，且只能收藏公开名片或自己的名片；名片夹用 `list_my_saved_cards()`
- 网页端不登录，只用 publishable key 调用 `get_public_card`

## 备注

- 字段类型和格式化函数在两个 app 中各有一份（`src/types/card.ts`、`src/lib/format.ts` 与 `lib/types.ts`、`lib/format.ts`），修改时需同步
- iOS bundleIdentifier 目前是占位的 `com.example.ecard`，EAS 打包前需改成自己的
