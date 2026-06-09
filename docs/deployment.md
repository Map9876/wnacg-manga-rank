# WNACG Toplist Archive 部署指南

## 前置要求

1. **Cloudflare 账户**: 用于部署 Workers、D1、KV
2. **GitHub 账户**: 用于代码托管和 GitHub Pages
3. **Node.js 18+**: 本地开发环境
4. **pnpm**: 包管理器

## 步骤 1: 克隆项目

```bash
git clone https://github.com/your-username/wnacg-toplist-archive.git
cd wnacg-toplist-archive
```

## 步骤 2: 安装依赖

```bash
pnpm install
```

## 步骤 3: 配置 Cloudflare

### 3.1 创建 D1 数据库

```bash
cd apps/crawler
wrangler d1 create wnacg-toplist-archive
```

记录输出的 `database_id`。

### 3.2 创建 KV 命名空间

```bash
wrangler kv:namespace create KV
```

记录输出的 `id`。

### 3.3 创建队列

```bash
wrangler queues create wnacg-toplist-queue
```

### 3.4 更新配置文件

编辑 `apps/crawler/wrangler.toml`:

```toml
[[d1_databases]]
binding = "DB"
database_name = "wnacg-toplist-archive"
database_id = "your-database-id"

[[kv_namespaces]]
binding = "KV"
id = "your-kv-namespace-id"
```

## 步骤 4: 初始化数据库

```bash
cd apps/crawler
wrangler d1 execute wnacg-toplist-archive --file=./src/schema.sql
```

## 步骤 5: 部署爬虫

```bash
cd apps/crawler
wrangler deploy
```

## 步骤 6: 配置 GitHub Secrets

在 GitHub 仓库设置中添加以下 Secrets:

1. `CLOUDFLARE_API_TOKEN`: Cloudflare API 令牌
2. `CLOUDFLARE_ACCOUNT_ID`: Cloudflare 账户 ID
3. `CLOUDFLARE_DATABASE_ID`: D1 数据库 ID
4. `CLOUDFLARE_KV_NAMESPACE_ID`: KV 命名空间 ID

## 步骤 7: 部署前端

### 方式 1: GitHub Pages (推荐)

1. 推送代码到 GitHub
2. GitHub Actions 会自动构建和部署
3. 在仓库设置中启用 GitHub Pages

### 方式 2: Cloudflare Pages

```bash
cd apps/web
pnpm deploy
```

## 步骤 8: 配置自定义域名 (可选)

### GitHub Pages

1. 在仓库设置中添加自定义域名
2. 配置 DNS CNAME 记录

### Cloudflare Pages

1. 在 Cloudflare Dashboard 中添加自定义域名
2. 配置 DNS 记录

## 验证部署

### 检查爬虫

1. 访问 Cloudflare Dashboard
2. 查看 Workers 和 D1 状态
3. 手动触发爬虫测试

### 检查前端

1. 访问 GitHub Pages URL
2. 测试排行榜显示
3. 测试图片代理

## 故障排除

### 爬虫无法运行

1. 检查 Cloudflare API 令牌权限
2. 检查 D1 数据库绑定
3. 查看 Workers 日志

### 前端无法加载数据

1. 检查 API 路由配置
2. 检查 CORS 设置
3. 查看浏览器控制台错误

### 图片无法显示

1. 检查图片代理 API
2. 检查域名白名单
3. 检查网络连接

## 监控与维护

### 查看日志

```bash
# 爬虫日志
wrangler tail

# GitHub Actions 日志
# 在 GitHub 仓库的 Actions 标签页查看
```

### 数据库维护

```bash
# 查看数据库大小
wrangler d1 info wnacg-toplist-archive

# 备份数据库
wrangler d1 export wnacg-toplist-archive --output=./backup.sql
```

### 更新爬虫

```bash
cd apps/crawler
wrangler deploy
```

## 性能优化

1. **启用缓存**: 配置 Cloudflare 缓存规则
2. **压缩图片**: 使用 WebP 格式
3. **CDN 加速**: 使用 Cloudflare CDN
4. **数据库索引**: 确保常用查询有索引

## 安全建议

1. **定期更新依赖**: 避免安全漏洞
2. **限制 API 访问**: 配置 CORS 和速率限制
3. **监控异常**: 设置警报和监控
4. **备份数据**: 定期备份数据库
