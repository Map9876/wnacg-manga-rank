# 部署日志 - 2026年5月26日

## 完整对话记录

### 用户问题 1

> Cloudflare 账号信息（来自 cf-proxy-flaresolverr 项目）
> 
> | 项目 | 值 |
> |------|-----|
> | 账号 | your-email@example.com |
> | Account ID | your-account-id |
> | API Token 名称 | your-token-name |
> | API Token | your-api-token |
> | Worker 名称 | aged-glade-ae28 |
> | 绑定域名 | e.map987.dpdns.org |
> 
> 这个是之前另外一个项目的token应该也可以用毕竟token是通用于workers的，不过就是可能需要新建workers， 这个能通过wrangler命令吗，zone_name = "map987.dpdns.org" 这个域名也可以通用，原ehentai项目是如何部署在workers上的吗，我还需要申请 CLOUDFLARE_DATABASE_ID 这个吗在网页上还是你可以通过命令申请。学习原ehentai的部署方式部署看看

### AI 回答 1

分析了 ehentai-toplist-archive 项目的部署方式：

1. **wrangler.toml 配置**: 使用 D1 数据库、KV 命名空间、Queues
2. **部署命令**: `wrangler deploy` 从 `apps/crawler/` 目录
3. **D1 数据库创建**: 手动使用 `wrangler d1 create wnacg-toplist-archive` 命令
4. **KV 创建**: 手动使用 `wrangler kv:namespace create KV` 命令
5. **Queue 创建**: 手动使用 `wrangler queues create wnacg-toplist-queue` 命令
6. **wrangler.toml 占位符**: `database_id` 和 KV `id` 必须填入实际 ID

安装了 wrangler：`npm install -g wrangler`

验证旧 Token：
```
wrangler whoami
# 输出: You are logged in with an Account API Token, associated with the account your-email@example.com's Account.
```

尝试创建 D1 数据库失败：
```
wrangler d1 create wnacg-toplist-archive
# 错误: Authentication error [code: 10000]
# 原因: 旧 Token 没有 D1 权限
```

### 用户问题 2

> 我的token只有workers没有kv d1权限 。我已经新申请了token了 your-new-api-token 有以下权限的 All zones in your-email@example.com's Account
> 
> Workers Routes Write
> Workers Scripts Write
> Workers KV Storage Write
> D1 Write
> Queues Write
> Cloudflare Pages Write
> Images Write

### AI 回答 2

使用新 Token 配置 wrangler：

```bash
export CLOUDFLARE_API_TOKEN=your-new-api-token
```

创建 D1 数据库：
```bash
wrangler d1 create wnacg-toplist-archive
# 输出: ✅ Successfully created DB 'wnacg-toplist-archive'
# 数据库 ID: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
```

创建 KV 命名空间：
```bash
wrangler kv:namespace create KV
# 输出: ✨ Success! Created KV namespace with ID xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

创建 Queue：
```bash
wrangler queues create wnacg-toplist-queue
# 输出: ✨ Success! Created queue wnacg-toplist-queue
```

### wrangler.toml 配置

```toml
name = "wnacg-toplist-archive"
main = "src/index.ts"
compatibility_date = "2024-01-01"

[vars]
CLOUDFLARE_ACCOUNT_ID = "your-account-id"
CLOUDFLARE_DATABASE_ID = "your-database-id"
CLOUDFLARE_API_TOKEN = "your-api-token"

[[d1_databases]]
binding = "DB"
database_name = "wnacg-toplist-archive"
database_id = "your-database-id"

[[kv_namespaces]]
binding = "KV"
id = "your-kv-namespace-id"

[[queues]]
binding = "QUEUE"
queue = "wnacg-toplist-queue"
```

### 部署步骤

1. 进入爬虫目录：
```bash
cd apps/crawler
```

2. 安装依赖：
```bash
npm install
```

3. 部署到 Cloudflare Workers：
```bash
wrangler deploy
```

4. 验证部署：
```bash
wrangler deployments list
```

### 部署结果

✅ 爬虫 Worker 部署成功
✅ D1 数据库创建成功
✅ KV 命名空间创建成功
✅ Queue 创建成功

### 后续配置

1. 设置 Cron Trigger 定时任务
2. 配置自定义域名
3. 测试爬虫功能
4. 部署前端应用

### 注意事项

- API Token 需要定期轮换
- 生产环境建议使用 Secret Manager
- 监控 Workers 日志和错误
- 定期备份 D1 数据库

---
*部署完成时间：2026年5月26日*