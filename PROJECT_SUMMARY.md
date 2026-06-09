# WNACG Toplist Archive 项目总结

## 项目概述

本项目是一个基于 **Cloudflare Workers** 和 **GitHub Actions** 的 WNACG 排行榜每日爬虫与展示页面。项目参考了多个开源项目，实现了完整的数据采集、存储和展示流程。

## 核心功能

### 1. 自动爬虫
- 每日自动爬取 WNACG 排行榜数据
- 支持日榜、周榜、月榜、年榜
- 自动处理域名变化

### 2. 数据存储
- 使用 Cloudflare D1 (SQLite) 存储数据
- 按年分表优化查询性能
- 支持历史数据查询

### 3. 图片存储（重要改进）

#### 问题分析
WNACG 封面图片域名会变化，原始链接会失效。

#### ❌ 错误方案：代理访问原始URL
- 代理访问原始图片URL
- 原始URL会失效，无法长期使用
- 代理没有用，因为原链接会失效的啊可能，代理又没有用

#### ✅ 正确方案：下载图片并本地存储
- 图片永久保存在 GitHub 仓库
- 不依赖原始URL
- WebP 格式压缩，节省 30% 空间
- 通过 GitHub Pages / Cloudflare Pages 提供访问
- 可配合腾讯云 EdgeOne CDN 加速

### 4. 前端展示
- 手机友好的响应式设计
- 3 列网格紧凑布局
- 无边框、无圆角设计

### 5. 双平台部署
- **Cloudflare Workers**: 主要部署平台
- **GitHub Pages**: 备用展示平台 + 图片托管

## 技术架构

### 后端 (爬虫)
```
Cloudflare Workers
├── Cron Triggers (定时任务)
├── Queues (任务队列)
├── D1 (数据库)
└── KV (域名缓存)
```

### 前端 (展示)
```
Next.js
├── Server Components (数据获取)
├── Client Components (交互)
├── API Routes (数据接口)
└── Static Export (GitHub Pages)
```

## 项目结构

```
wnacg-toplist-archive/
├── apps/
│   ├── crawler/          # Cloudflare Worker 爬虫
│   │   ├── src/
│   │   │   ├── index.ts         # 入口文件
│   │   │   ├── domain.ts        # 域名管理
│   │   │   ├── crawl-toplist.ts # 排行榜爬取
│   │   │   └── schema.sql       # 数据库 Schema
│   │   ├── wrangler.toml        # Cloudflare 配置
│   │   └── package.json
│   └── web/              # Next.js 前端
│       ├── src/
│       │   ├── app/
│       │   │   ├── page.tsx          # 主页面
│       │   │   ├── layout.tsx        # 布局
│       │   │   ├── globals.css       # 全局样式
│       │   │   └── api/
│       │   │       ├── toplist/route.ts  # 排行榜 API
│       │   │       └── image/route.ts    # 图片代理
│       │   └── components/
│       │       ├── toplist-view.tsx   # 排行榜视图
│       │       ├── period-selector.tsx # 类型选择器
│       │       └── date-selector.tsx  # 日期选择器
│       ├── next.config.js
│       ├── tailwind.config.ts
│       └── package.json
├── packages/
│   └── db/               # 共享数据库层
│       └── src/
│           ├── index.ts
│           └── schema.ts
├── docs/                 # 文档
│   ├── architecture.md
│   └── deployment.md
├── .github/
│   └── workflows/
│       └── deploy.yml    # GitHub Actions
├── README.md
├── LICENSE
├── .env.example
└── .gitignore
```

## 参考项目

| 项目 | 用途 | 链接 |
|------|------|------|
| ehentai-toplist-archive | 主要架构参考 | https://github.com/gwen31792/ehentai-toplist-archive |
| venera-configs/wnacg | WNACG 页面解析 | https://github.com/mythic3011/venera-configs/tree/main/plugins/wnacg |
| PicaComic/ht_manga.dart | 排行榜 URL 处理 | https://github.com/Pacalini/PicaComic/blob/master/lib/comic_source/built_in/ht_manga.dart |
| ComicReadScript/siteUrl.ts | 域名获取逻辑 | https://github.com/hymbz/ComicReadScript/blob/master/scripts/plugin/siteUrl.ts |
| crawl/crawler.py | 爬虫实现参考 | https://github.com/Phamvanvy/crawl/blob/main/crawler.py |

## 关键设计决策

### 1. 域名管理
- 从 wnacg01.link 获取最新域名
- 使用 KV 缓存域名列表
- 每 6 小时自动更新

### 2. 数据存储
- 使用 D1 而非文件存储
- 按年分表优化性能
- 支持复杂查询和聚合

### 3. 图片处理
- 通过 API 代理图片请求
- 缓存图片避免域名失效
- 统一访问入口

### 4. 前端设计
- 手机优先的响应式设计
- 3 列网格紧凑布局
- 无边框、无圆角设计
- 信息密度高

## 部署方式

### Cloudflare Workers (主要)
1. 创建 D1 数据库和 KV 命名空间
2. 配置 wrangler.toml
3. 运行 `wrangler deploy`

### GitHub Pages (备用)
1. 推送代码到 GitHub
2. GitHub Actions 自动构建
3. 部署到 GitHub Pages

## 环境变量

```bash
# Cloudflare
CLOUDFLARE_API_TOKEN=your_token
CLOUDFLARE_ACCOUNT_ID=your_account_id
CLOUDFLARE_DATABASE_ID=your_database_id
CLOUDFLARE_KV_NAMESPACE_ID=your_kv_id

# GitHub
GITHUB_TOKEN=your_token
```

## 定时任务

| 任务 | Cron | 说明 |
|------|------|------|
| 排行榜爬取 | `0 1 * * *` | 每天凌晨 1 点 |
| 域名更新 | `0 */6 * * *` | 每 6 小时 |

## 性能优化

1. **数据库索引**: 为常用查询字段创建索引
2. **图片代理**: 统一代理避免跨域问题
3. **静态生成**: 前端页面预渲染
4. **CDN 分发**: Cloudflare 全球 CDN

## 扩展性

### 添加新的排行榜类型
1. 在 `crawl-toplist.ts` 中添加新的 `PeriodType`
2. 更新 URL 构建逻辑
3. 更新前端选择器

### 支持更多数据字段
1. 更新 `comics` 表结构
2. 修改 HTML 解析逻辑
3. 更新前端显示

## 监控与维护

1. **Cloudflare Workers 日志**: 实时查看爬虫运行状态
2. **D1 查询统计**: 监控数据库性能
3. **GitHub Actions 日志**: 查看部署状态

## 安全考虑

1. **域名验证**: 只允许访问 WNACG 域名
2. **速率限制**: 避免频繁请求被封
3. **错误处理**: 优雅处理网络异常
4. **数据验证**: 验证解析的数据格式

## 未来改进

1. **数据可视化**: 添加排行榜趋势图表
2. **用户收藏**: 支持用户收藏功能
3. **推送通知**: 新榜单更新通知
4. **多语言支持**: 支持更多语言
5. **API 开放**: 提供公开 API 接口

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
