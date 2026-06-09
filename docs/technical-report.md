# WNACG Toplist Archive 技术报告

## 项目概述

本项目是一个基于 **Cloudflare Workers** 和 **GitHub Actions** 的 WNACG 排行榜每日爬虫与展示页面。

---

## 技术架构

### 后端（爬虫）
- **Cloudflare Workers**: 无服务器计算平台
- **Cloudflare D1**: SQLite 边缘数据库
- **Cloudflare KV**: 键值存储（域名缓存）
- **Cloudflare Queues**: 消息队列（任务调度）

### 前端（展示）
- **Next.js 14**: React 框架
- **Tailwind CSS**: 实用优先的 CSS 框架
- **GitHub Pages**: 静态网站托管

### 图片存储
- **GitHub 仓库**: 永久存储封面图片
- **WebP 格式**: 比 JPEG 小 30%
- **腾讯云 EdgeOne CDN**: 国内访问加速（可选）

---

## 参考项目

| 项目 | 链接 | 用途 |
|------|------|------|
| ehentai-toplist-archive | https://github.com/gwen31792/ehentai-toplist-archive | 主要架构参考，CF Workers 爬虫 + Next.js 前端 |
| venera-configs/wnacg | https://github.com/mythic3011/venera-configs/tree/main/plugins/wnacg | WNACG 页面解析逻辑，域名获取机制 |
| PicaComic/ht_manga.dart | https://github.com/Pacalini/PicaComic/blob/master/lib/comic_source/built_in/ht_manga.dart | WNACG 排行榜 URL 处理，分页逻辑 |
| ComicReadScript/siteUrl.ts | https://github.com/hymbz/ComicReadScript/blob/master/scripts/plugin/siteUrl.ts | wnacg01.link 域名获取逻辑 |
| crawl/crawler.py | https://github.com/Phamvanvy/crawl/blob/main/crawler.py | WNACG 爬虫实现，反检测策略 |

---

## ehentai-toplist-archive 技术栈分析

ehentai-toplist-archive 项目确实使用了 Next.js + Tailwind CSS 和 Cloudflare D1，是本项目的核心参考。

### 前端技术栈
- **React 19** + **Next.js 16**
- **Tailwind CSS** + **shadcn/ui**
- **TanStack Table** + **TanStack Virtual**（虚拟滚动）
- **next-intl**（国际化，支持中英文）

### 数据库技术栈
- **Cloudflare D1** (SQLite 边缘数据库)
- **Drizzle ORM** + **drizzle-zod**（数据校验）

### 部署技术栈
- **OpenNext for Cloudflare** - 将 Next.js 编译为 Cloudflare Workers 兼容格式
- **Wrangler** - Cloudflare CLI 工具

### 其他技术栈
- **Cloudflare KV** - 标签翻译缓存
- **Cloudflare Queues** - 爬取任务队列
- **Cloudflare Durable Objects** - APAC 代理（规避地区封锁）

---

## 技术栈对比

| 技术 | ehentai-toplist-archive | wnacg-toplist-archive（本项目） |
|------|------------------------|--------------------------------|
| 前端框架 | Next.js 16 | Next.js 14 |
| UI 库 | shadcn/ui + Tailwind CSS | Tailwind CSS |
| 数据库 | Cloudflare D1 | Cloudflare D1 |
| ORM | Drizzle ORM | 原生 SQL |
| 国际化 | next-intl | 无 |
| 表格组件 | TanStack Table | 简单网格 |
| 虚拟滚动 | TanStack Virtual | 无 |
| 数据校验 | Zod 4 | 无 |

---

## 参考价值总结

ehentai-toplist-archive 是一个非常优秀的项目，本项目参考了它的：

1. **爬虫架构** - Cron Trigger + Queue 解耦调度和执行，避免 Cron 超时
2. **数据库设计** - 按年分表优化性能（toplist_items_2023, toplist_items_2024...）
3. **前端设计** - Server Component + URL 参数驱动，首屏渲染快
4. **部署方式** - Cloudflare Workers + GitHub Pages 双平台部署
5. **图片处理** - 预览图元数据同步，宽高/MIME/字节数探测
6. **错误恢复** - 临时 IP 封禁检测、451 地区封锁处理、D1 超时重试

---

## 核心功能

### 1. 自动爬虫
- 每日自动爬取 WNACG 排行榜数据
- 支持日榜、周榜、月榜、年榜
- 自动处理域名变化

### 2. 域名管理
- 从 wnacg01.link 发布页获取最新域名
- 使用 KV 缓存域名列表
- 每 6 小时自动更新

### 3. 图片存储（重要改进）

#### 问题分析
WNACG 封面图片域名会变化，原始链接会失效。

#### ❌ 错误方案：代理访问原始URL
- 代理访问原始图片URL
- 原始URL会失效，无法长期使用
- 代理没有用，因为原链接会失效

#### ✅ 正确方案：下载图片并本地存储
1. **下载图片并本地存储** - 图片永久保存在 GitHub 仓库，不依赖原始URL
2. **WebP 格式** - 比 JPEG 小 30%，节省空间
3. **GitHub Pages / Cloudflare Pages** - 免费托管图片
4. **腾讯云 EdgeOne CDN** - 国内访问加速

#### 图片存储结构
```
images/
├── 2026/
│   ├── 05/
│   │   ├── 26/
│   │   │   ├── day/
│   │   │   │   ├── 1_362035.webp    # 排名_漫画ID.webp
│   │   │   │   ├── 2_362036.webp
│   │   │   │   └── ...
│   │   │   ├── week/
│   │   │   ├── month/
│   │   │   └── year/
│   │   └── 25/
│   └── ...
└── ...
```

#### 访问方式

**方式一：GitHub Pages（免费）**
```
https://your-username.github.io/wnacg-toplist-archive/images/2026/05/26/day/1_362035.webp
```

**方式二：Cloudflare Pages（免费，更快）**
```
https://your-domain.pages.dev/images/2026/05/26/day/1_362035.webp
```

**方式三：腾讯云 EdgeOne CDN（最快，推荐）**
```
https://cdn.your-domain.com/images/2026/05/26/day/1_362035.webp
```

#### 优势对比

| 方案 | 成本 | 速度 | 可靠性 | 说明 |
|------|------|------|--------|------|
| GitHub Pages | 免费 | 一般 | 高 | 适合小规模 |
| Cloudflare Pages | 免费 | 快 | 高 | 推荐 |
| 腾讯云 EdgeOne | 按量付费 | 最快 | 高 | 国内访问优化 |

### 4. 数据库设计

```sql
-- 漫画信息表
CREATE TABLE comics (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  cover_url TEXT,           -- 原始封面URL（可能会失效）
  local_cover_path TEXT,    -- 本地存储的封面路径（永久有效）
  pages INTEGER,
  upload_time TEXT
);

-- 排行榜记录表
CREATE TABLE toplist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  comic_id INTEGER NOT NULL,
  rank INTEGER NOT NULL,
  period_type TEXT NOT NULL,  -- day/week/month/year
  list_date TEXT NOT NULL,    -- YYYY-MM-DD
  FOREIGN KEY (comic_id) REFERENCES comics(id)
);
```

### 5. 前端设计
- 手机友好的响应式设计
- 3 列网格紧凑布局
- 无边框、无圆角设计
- 信息密度高

---

## 项目结构

```
wnacg-toplist-archive/
├── apps/
│   ├── crawler/              # Cloudflare Worker 爬虫
│   │   ├── src/
│   │   │   ├── index.ts             # 入口文件
│   │   │   ├── domain.ts            # 域名管理
│   │   │   ├── crawl-toplist.ts     # 排行榜爬取
│   │   │   ├── download-cover.ts    # 封面图片下载
│   │   │   └── schema.sql           # 数据库 Schema
│   │   ├── wrangler.toml
│   │   └── package.json
│   └── web/                  # Next.js 前端
│       ├── src/
│       │   ├── app/
│       │   │   ├── page.tsx          # 主页面
│       │   │   ├── layout.tsx        # 布局
│       │   │   └── api/
│       │   │       ├── toplist/route.ts  # 排行榜 API
│       │   │       └── image/route.ts    # 图片访问 API
│       │   └── components/
│       │       ├── toplist-view.tsx   # 排行榜视图
│       │       ├── period-selector.tsx # 类型选择器
│       │       └── date-selector.tsx  # 日期选择器
│       └── package.json
├── packages/
│   └── db/                   # 共享数据库层
├── images/                   # 封面图片存储（由 GitHub Actions 管理）
├── docs/                     # 文档
│   ├── architecture.md
│   ├── deployment.md
│   ├── image-storage.md
│   └── technical-report.md   # 本文件
├── .github/
│   └── workflows/
│       ├── deploy.yml            # 部署工作流
│       └── download-covers.yml   # 图片下载工作流
├── README.md
└── PROJECT_SUMMARY.md
```

---

## 定时任务

| 任务 | Cron 表达式 | 说明 |
|------|-------------|------|
| 排行榜爬取 | `0 1 * * *` | 每天凌晨 1 点 |
| 域名更新 | `0 */6 * * *` | 每 6 小时 |
| 图片下载 | `0 3 * * *` | 每天凌晨 3 点 |

---

## 部署流程

### 1. Cloudflare Workers（爬虫）
```bash
cd apps/crawler
wrangler deploy
```

### 2. GitHub Pages（前端 + 图片）
```bash
git push origin main
# GitHub Actions 自动构建和部署
```

### 3. 腾讯云 EdgeOne CDN（可选）
1. 添加加速域名
2. 配置回源到 GitHub Pages
3. 配置缓存规则

---

## 环境变量

```bash
# Cloudflare
CLOUDFLARE_API_TOKEN=your_token
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_DATABASE_ID=your_database_id

# GitHub
GITHUB_TOKEN=your_token
GITHUB_REPO=owner/repo
```

---

## 扩展性

### 添加新的排行榜类型
1. 在 `crawl-toplist.ts` 中添加新的 `PeriodType`
2. 更新 URL 构建逻辑
3. 更新前端选择器

### 支持更多数据字段
1. 更新 `comics` 表结构
2. 修改 HTML 解析逻辑
3. 更新前端显示

---

## 监控与维护

1. **Cloudflare Workers 日志**: 实时查看爬虫运行状态
2. **D1 查询统计**: 监控数据库性能
3. **GitHub Actions 日志**: 查看部署状态
4. **图片存储监控**: 检查 images/ 目录大小

---

## 安全考虑

1. **域名验证**: 只允许访问 WNACG 域名
2. **速率限制**: 避免频繁请求被封
3. **错误处理**: 优雅处理网络异常
4. **数据验证**: 验证解析的数据格式

---

## 未来改进

1. **数据可视化**: 添加排行榜趋势图表
2. **用户收藏**: 支持用户收藏功能
3. **推送通知**: 新榜单更新通知
4. **多语言支持**: 支持更多语言
5. **API 开放**: 提供公开 API 接口

---

## 许可证

MIT License
