# WNACG Toplist Archive 架构设计

## 项目概述

基于 Cloudflare Workers 和 GitHub Actions 的 WNACG 排行榜每日爬虫与展示页面。

## 技术栈

### 后端 (爬虫)
- **Cloudflare Workers**: 无服务器计算平台
- **Cloudflare D1**: SQLite 边缘数据库
- **Cloudflare KV**: 键值存储（域名缓存）
- **Cloudflare Queues**: 消息队列（任务调度）

### 前端 (展示)
- **Next.js**: React 框架
- **Tailwind CSS**: 实用优先的 CSS 框架
- **GitHub Pages**: 静态网站托管（备用）

### 部署
- **GitHub Actions**: CI/CD 自动化
- **Cloudflare Pages**: 前端部署

## 数据流

```
WNACG 排行榜页面
    ↓ (Cron Trigger)
Cloudflare Worker 爬虫
    ↓ (HTML 解析)
Cloudflare D1 数据库
    ↓ (API 查询)
Next.js 前端
    ↓ (静态生成)
GitHub Pages / Cloudflare Pages
```

## 核心模块

### 1. 域名管理 (`domain.ts`)
- 从 wnacg01.link 获取最新域名
- 缓存到 Cloudflare KV
- 定期更新（每 6 小时）

### 2. 排行榜爬取 (`crawl-toplist.ts`)
- 爬取日榜、周榜、月榜、年榜
- 解析 HTML 提取漫画信息
- 保存到 D1 数据库

### 3. 图片代理 (`image/route.ts`)
- 代理 WNACG 封面图片
- 缓存图片避免域名失效
- 统一访问入口

### 4. 前端展示 (`toplist-view.tsx`)
- 手机友好布局
- 3 列网格显示
- 无边框、无圆角设计

## 数据库设计

### comics 表
```sql
CREATE TABLE comics (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  cover_url TEXT,
  pages INTEGER,
  upload_time TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

### toplist_items 表
```sql
CREATE TABLE toplist_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  comic_id INTEGER NOT NULL,
  rank INTEGER NOT NULL,
  period_type TEXT NOT NULL,
  list_date TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (comic_id) REFERENCES comics(id),
  UNIQUE(comic_id, period_type, list_date)
);
```

## 部署流程

### 1. Cloudflare Workers 部署
```bash
cd apps/crawler
wrangler deploy
```

### 2. GitHub Pages 部署
```bash
cd apps/web
npm run build
# 自动部署到 GitHub Pages
```

### 3. 环境变量配置
- `CLOUDFLARE_API_TOKEN`: Cloudflare API 令牌
- `CLOUDFLARE_ACCOUNT_ID`: Cloudflare 账户 ID
- `CLOUDFLARE_DATABASE_ID`: D1 数据库 ID

## 定时任务

| 任务 | Cron 表达式 | 说明 |
|------|-------------|------|
| 排行榜爬取 | `0 1 * * *` | 每天凌晨 1 点 |
| 域名更新 | `0 */6 * * *` | 每 6 小时 |

## 扩展性

### 添加新的排行榜类型
1. 在 `crawl-toplist.ts` 中添加新的 `PeriodType`
2. 更新 URL 构建逻辑
3. 更新前端选择器

### 支持更多数据字段
1. 更新 `comics` 表结构
2. 修改 HTML 解析逻辑
3. 更新前端显示

## 性能优化

1. **图片懒加载**: 使用 Next.js Image 组件
2. **数据缓存**: 使用 Cloudflare KV 缓存域名
3. **静态生成**: 前端页面预渲染
4. **CDN 分发**: Cloudflare 全球 CDN

## 监控与日志

1. **Cloudflare Workers 日志**: 实时查看爬虫运行状态
2. **D1 查询统计**: 监控数据库性能
3. **GitHub Actions 日志**: 查看部署状态

## 安全考虑

1. **域名验证**: 只允许访问 WNACG 域名
2. **速率限制**: 避免频繁请求被封
3. **错误处理**: 优雅处理网络异常
4. **数据验证**: 验证解析的数据格式
