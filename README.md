# Postoria 电子名片

面向美国用户：界面为美式英文（文案集中在 `apps/mobile/src/lib/strings.ts`），电话按 (555) 123-4567 显示，字段优先 LinkedIn / Instagram / X，地址点开用 Apple 地图。

```
apps/mobile          Expo + TypeScript + expo-router（iOS App）
apps/web             Next.js（名片页 /c/[id]、vCard、Apple Wallet 卡券、隐私政策/条款）
supabase/migrations  数据库迁移 SQL（按文件名顺序执行）
scripts              图标生成脚本
```

两个 app 各自独立安装依赖（不是 npm workspaces），避免 Metro 与 Next 的依赖提升冲突。

## 功能

- 登录：邮箱 6 位验证码；Sign in with Apple（仅 iPhone 显示）
- 名片：新建/编辑/删除、照片和 Logo、颜色、字段拖动排序、公开/私密
- 分享：二维码、系统分享、Add to Apple Wallet（.pkpass）
- 收藏：App 内扫码或粘贴链接；备注；Add to Contacts（vCard，含照片）
- 离线：自己的名片和二维码在没网时也能打开
- 网页：名片页、iMessage 链接预览图、隐私政策 `/privacy`、服务条款 `/terms`
- 账号：设置页可删除账号（App Store 要求），连同名片、收藏、图片一起删除

## 首次安装

```
cd apps/mobile && npm install
cd apps/web && npm install
```

## 开发

- App：`npm run mobile`，用 iPhone 上的 Expo Go 扫描终端里的二维码
- App 网页版（快速调试，不能代替真机；相机扫码和 Apple 登录只能在 iPhone 上测）：`cd apps/mobile && npm run web`
- 网页：`npm run web`，打开 http://localhost:3000
- 类型检查：`npm run typecheck`
- 重新生成图标：`powershell -ExecutionPolicy Bypass -File scripts/generate-icons.ps1`

## 环境变量

复制 `apps/mobile/.env.example`、`apps/web/.env.example` 为 `.env.local` 再填写，`.env*` 不会提交到 git。
所有依赖域名、公司信息、Apple 账号的值都做成了环境变量，未配置时使用占位或自动隐藏对应功能。

## 线上环境

| 部分 | 位置 |
|---|---|
| 网站 | https://postoria.us.com（Vercel 项目 `postoria`，Root Directory `apps/web`，推送 `main` 自动部署） |
| App 网页版 | https://app.postoria.us.com（Vercel 项目 `postoria-app`，Root Directory `apps/mobile`，构建见 `apps/mobile/vercel.json`；环境变量 `EXPO_PUBLIC_SUPABASE_URL`、`EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY`、`EXPO_PUBLIC_WEB_BASE_URL`） |
| iOS 云端构建 | Expo 项目 `@miaomiaogong/postoria`；模拟器包：`eas build -p ios --profile simulator` |
| 代码 | GitHub 私有仓库 `491981317/postoria` |
| 数据库/登录/存储 | Supabase 项目 `ecard`（美国东部） |
| 发信 | Resend，域名 `postoria.us.com`，发件人 `Postoria <no-reply@postoria.us.com>` |
| DNS | Porkbun：根域名 A → Vercel；`app` CNAME → Vercel；`resend._domainkey`、`rsend`、`send`、`_dmarc` → Resend；MX/SPF → Porkbun 邮件转发（support@ → 个人邮箱） |

Vercel 环境变量：`SUPABASE_URL`、`SUPABASE_PUBLISHABLE_KEY`、`NEXT_PUBLIC_SITE_URL`。

## 上线前清单

| 事项 | 需要什么 | 填到哪里 |
|---|---|---|
| ~~域名 + 部署网页~~ | 已完成 | — |
| ~~发件邮箱~~ | 已完成 | — |
| Bundle ID | 确定后不可改 | mobile `IOS_BUNDLE_ID`，web `IOS_BUNDLE_ID` |
| Universal Links | Apple Team ID | web `APPLE_TEAM_ID` |
| Sign in with Apple | Supabase 开启 Apple provider，Client IDs 填 Bundle ID 和 `host.exp.Exponent` | Supabase 后台 |
| Apple Wallet | Pass Type ID 证书、私钥、WWDR 证书 | web `APPLE_PASS_*`、`APPLE_WWDR_CERT` |
| 法律文件 | 公司名、联系邮箱、所在州；请律师审阅 | web `NEXT_PUBLIC_COMPANY_NAME` 等 |
| “Add to Apple Wallet” 按钮 | 换成 Apple 官方徽章图 | `apps/mobile/src/app/card/[id].tsx` |
| 验证码位数 | 目前是 8 位；想改成美国常见的 6 位可在 Supabase → Authentication → Providers → Email 设置 | Supabase 后台 |

## 数据库

- `cards.id` 由服务端生成 12 位随机 base62，插入时忽略客户端传值，更新时禁止修改
- RLS：名片仅本人可读写；公开名片只能通过 `get_public_card(id)` 按 id 读取，无法列出
- `saved_cards` 仅本人可读写，且只能收藏公开名片或自己的名片
- 图片存储桶 `card-images`：公开读取；只能上传/删除自己文件夹（`<user id>/`）内的文件，不能列出别人的文件
- `delete_my_account()`：删除当前用户，级联删除资料、名片、收藏
- API 角色只授予 App 用到的权限（见 `20261129000200_api_grants.sql`）

## 备注

- 字段类型和格式化函数在两个 app 中各有一份（`src/types/card.ts`、`src/lib/format.ts` 与 `lib/types.ts`、`lib/format.ts`），修改时需同步
