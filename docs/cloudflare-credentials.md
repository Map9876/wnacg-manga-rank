# Cloudflare 凭证信息

> 此文件供后续 AI 或开发者参考使用，凭证信息已脱敏。

## 账号信息

| 项目 | 值 |
|------|-----|
| 邮箱 | your-email@example.com |
| Account ID | your-account-id |
| Dashboard URL | https://dash.cloudflare.com/your-account-id |

## API Token

### 当前使用（全权限）

| 项目 | 值 |
|------|-----|
| Token | your-cloudflare-api-token |
| 权限 | Workers Scripts, KV Storage, D1, Queues, R2, Pages, Images 等全部权限 |
| 适用范围 | All zones in your-account's Account |

### 旧 Token（仅 Workers）

| 项目 | 值 |
|------|-----|
| Token 名称 | your-old-token-name |
| Token | your-old-cloudflare-api-token |
| 权限 | 仅 Workers Scripts |
| 来源 | cf-proxy-flaresolverr 项目 |

## 配置说明

请在 Cloudflare Dashboard 中创建 API Token，权限配置如下：

1. **Workers Scripts** - 读写权限
2. **KV Storage** - 读写权限
3. **D1** - 读写权限
4. **Queues** - 读写权限
5. **R2** - 读写权限
6. **Pages** - 读写权限
7. **Images** - 读写权限

## 安全建议

- 定期轮换 API Token
- 使用最小权限原则
- 不要在代码中硬编码 Token
- 使用环境变量或 Secret Manager 存储敏感信息