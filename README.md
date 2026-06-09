# WNACG Toplist Archive

## 开发会话 Session ID

```
/resume 8ba10bb2-4c30-4cf6-be65-0d27ffacfd7a  # wnacg rank 开发
```

基于 Cloudflare Workers 和 GitHub Actions 的 WNACG 排行榜每日爬虫与展示页面。

## 项目来源与参考

### 核心参考项目

| 项目 | 链接 | 用途 |
|------|------|------|
| ehentai-toplist-archive | https://github.com/gwen31792/ehentai-toplist-archive | 主要架构参考，CF Workers 爬虫 + Next.js 前端 |
| venera-configs/wnacg | https://github.com/mythic3011/venera-configs/tree/main/plugins/wnacg | WNACG 页面解析逻辑 |
| PicaComic/ht_manga.dart | https://github.com/Pacalini/PicaComic/blob/master/lib/comic_source/built_in/ht_manga.dart | WNACG 排行榜 URL 处理 |
| ComicReadScript/siteUrl.ts | https://github.com/hymbz/ComicReadScript/blob/master/scripts/plugin/siteUrl.ts | wnacg01.link 域名获取 |
| crawl/crawler.py | https://github.com/Phamvanvy/crawl/blob/main/crawler.py | WNACG 爬虫实现 |

### 技术栈

- **爬虫**: Cloudflare Workers (Cron Triggers + Queues)
- **前端**: Next.js + Tailwind CSS
- **数据库**: Cloudflare D1 (SQLite)
- **部署**: Cloudflare Workers + GitHub Pages (备用)

## 排行榜类型

| 类型 | URL 模式 | 说明 |
|------|----------|------|
| 日榜 | `/albums-favorite_ranking-type-day.html` | 每日更新 |
| 周榜 | `/albums-favorite_ranking-type-week.html` | 每周更新 |
| 月榜 | `/albums-favorite_ranking-type-month.html` | 每月更新 |
| 年榜 | `/albums-favorite_ranking-type-year.html` | 每年更新 |

## 域名处理

WNACG 域名会变化，需要从发布页获取最新域名：
- 发布页: https://wnacg01.link/
- 获取逻辑: 解析页面中的 `<i>` 标签提取域名列表

## 图片存储方案

WNACG 封面图片域名会变化，原始链接会失效。解决方案：
1. **下载图片并本地存储** - 永久保存，不依赖原始URL
2. **WebP 格式** - 比 JPEG 小 30%，节省空间
3. **GitHub Pages / Cloudflare Pages** - 免费托管图片
4. **腾讯云 EdgeOne CDN** - 国内访问加速（可选）

图片存储结构：
```
images/
├── 2026/
│   ├── 05/
│   │   ├── 26/
│   │   │   ├── day/
│   │   │   │   ├── 1_362035.webp
│   │   │   │   ├── 2_362036.webp
│   │   │   │   └── ...
│   │   │   ├── week/
│   │   │   ├── month/
│   │   │   └── year/
```

详细说明请参考 [图片存储方案文档](docs/image-storage.md)

## 文档索引

| 文档 | 说明 |
|------|------|
| [技术报告](docs/technical-report.md) | 完整技术架构和参考项目分析 |
| [图片存储方案](docs/image-storage.md) | 图片下载存储方案说明 |
| [部署指南](docs/deployment.md) | 部署步骤和配置说明 |
| [部署日志 2026-05-26](docs/deployment-log-2026-05-26.md) | 完整部署过程记录（含对话原文） |
| [Cloudflare 凭证](docs/cloudflare-credentials.md) | 账号、Token、资源 ID 等完整信息 |

### 报告内容包括

1. **技术架构** - 后端、前端、图片存储
2. **参考项目** - 5个开源项目的链接和用途
3. **ehentai-toplist-archive 技术栈分析** - 详细的技术栈对比
4. **核心功能** - 自动爬虫、域名管理、图片存储
5. **图片存储方案** - 错误方案 vs 正确方案
6. **项目结构** - 完整目录结构
7. **定时任务** - Cron 表达式
8. **部署流程** - Cloudflare Workers、GitHub Pages、腾讯云 EdgeOne
9. **环境变量** - 需要配置的变量
10. **扩展性** - 如何添加新功能
11. **监控与维护** - 日志和统计
12. **安全考虑** - 域名验证、速率限制等
13. **未来改进** - 数据可视化、用户收藏等

## 项目结构

```
wnacg-manga-rank/
├── apps/
│   ├── crawler/          # Cloudflare Worker 爬虫
│   └── web/              # Next.js 前端
├── packages/
│   └── db/               # 共享数据库层
├── docs/                 # 文档
├── html/                 # HTML/CSS/JS 文件
├── README.md
└── 其他配置文件
```

**注意**: 对话记录备份已移动到 `/workspace/backup_jsonl_final/wnacg-jsonl`

## 部署

### Cloudflare Workers

```bash
cd apps/crawler
pnpm deploy
```

### GitHub Actions

自动部署到 GitHub Pages，作为备用展示。

## 许可证

MIT
