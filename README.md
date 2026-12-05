# 学术机会雷达 · Opportunity Radar

[![ci](https://github.com/momenhanyhisin-cloud/opportunity-radar/actions/workflows/ci.yml/badge.svg)](https://github.com/momenhanyhisin-cloud/opportunity-radar/actions/workflows/ci.yml)

经核实的学术机会数据库与追踪平台：国际会议、夏校、线上课程，截止状态按当天日期自动计算，中英双语界面，支持收藏追踪、邮件订阅周报与管理后台维护。

> 从静态 HTML 工作台升级而来的全栈应用 —— 数据在线管理、截止状态实时计算、登录收藏追踪、每周邮件提醒、每月自动更新。

**在线地址**：https://opportunity-radar-07814.app.workbuddy.host/?sharecode=FEMXCY6JAR
**GitHub 仓库**：https://github.com/momenhanyhisin-cloud/opportunity-radar

## ✨ 功能特性

- **数据库驱动**：机会条目存于云数据库（PostgreSQL + RLS 行级安全，当前 37 条：计算机/AI 22 + 生物医学/工程/社科各 5），前端实时读取，不再手改 HTML
- **截止状态实时计算**：按当天日期自动计算（≤7 天标红「紧急」、≤30 天「即将」、已过自动转「投稿已截止」、`9999-12-31` 视为「常年开放」）
- **中英双语切换**：右上角一键切换（UI 全量翻译；数据内容保留原始语言，英文模式下标题优先显示英文名）
- **筛选与搜索**：学科标签 × 类型标签 × 关键词搜索，按状态权重排序
- **用户系统**：邮箱验证码 / 手机验证码 / 微信登录；收藏夹「我的追踪」按截止紧迫度排序，数据按用户隔离（RLS）
- **邮件订阅**：首页订阅后每周一 09:00 自动推送「未来 30 天即将截止」摘要邮件
- **每月数据更新**：每月 1 号自动调研四学科新机会，经官网核验后入库并邮件汇报；随时也可直接说「更新」即时触发
- **管理后台** `admin.html`：在线增删改查 + JSON 批量导入，仅管理员账号可用
- **真实性校验**：只收 CCF 目录在列 / IEEE·ACM·ACL 等权威学会主办、往届论文可查的会议，剔除「包检索/包录用」水会

## 🗂 目录结构

```
opportunity-radar/
├── index.html        # 主站（机会看板）
├── admin.html        # 管理后台（需管理员权限）
├── css/style.css     # 样式
└── js/
    ├── cloud.js      # 云服务客户端初始化（endpoint + publishableKey）
    ├── i18n.js       # 中英双语字典与切换逻辑
    ├── auth.js       # 登录/注册（邮箱、手机验证码、微信 OAuth）
    ├── app.js        # 主站逻辑（渲染、筛选、收藏、订阅）
    └── admin.js      # 后台逻辑（CRUD、批量导入、权限闸门）
```

纯静态前端，无构建步骤。后端为 WorkBuddy 云服务（PostgreSQL + 认证），通过 CDN SDK（`@tencent-ai/workbuddy-cloud-sdk`）直连。

## 🤖 CI

每次 push 自动跑：全部 JS 语法检查（`node --check`）、`js/cloud.js` 配置的 sha256 完整性校验、两个 HTML 页面 sanity 检查。修改 `cloud.js` 后需同步重新生成 `SHA256SUMS`。本仓库为私有仓库，badge 仅对有访问权限的登录用户可见。

## 🚀 本地运行

```bash
cd opportunity-radar
python3 -m http.server 8080
# 打开 http://127.0.0.1:8080
```

## ☁️ 数据表（云数据库 `wbapp_8KtmzK2nHXc9U6Ai9Bob45`）

| 表 | 说明 | 权限（RLS） |
|---|---|---|
| `opportunities` | 机会条目（15 个业务字段 + created_at/updated_at） | 公开读；仅 admins 表内管理员可写 |
| `favorites` | 用户收藏（owner_id 自动填充 auth.uid()） | 每人仅读写自己的行 |
| `subscribers` | 邮件订阅（邮箱唯一） | 任何人可插入；读取仅服务端 |
| `admins` | 管理员名单 | 公开读；仅服务端写入 |

### opportunities 关键字段
`name_cn`、`name_en`、`type`（国际会议/夏校/线上课程）、`discipline`、`org`、`highlight`、`ccf`（等级标签）、`deadline`（对外展示文本）、`deadline_sort`（YYYY-MM-DD，排序与截止计算用，常年开放填 `9999-12-31`）、`event_time`、`url`、`url2`、`social`、`social_src`、`verify`（真实性校验）。

## 🔐 配置说明

`js/cloud.js` 中的 `publishableKey` 是**客户端公开密钥**（设计初衷即嵌入前端，类似 Supabase anon key），可安全提交公开仓库；写操作权限由数据库 RLS 策略兜底（仅 admins 表内的管理员可写）。请勿将任何服务端密钥提交入库。

## 🤖 自动化任务

| 任务 | 频率 | 说明 |
|---|---|---|
| 每周截止周报 | 每周一 09:00 | 查库生成摘要，经 QQ 邮箱发给站长与订阅者 |
| 每月数据更新 | 每月 1 号 09:00 | 调研四学科新机会，官网核验后入库并邮件汇报 |

手动更新：直接对助手说「更新学术机会雷达数据」即可即时执行同一套调研 + 核验 + 入库流程。

## 📄 License

MIT
