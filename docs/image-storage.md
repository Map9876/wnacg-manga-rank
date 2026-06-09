# 图片存储方案

## 问题分析

WNACG 封面图片域名会变化，原始链接会失效。

### ❌ 错误方案：代理访问原始URL
- 代理访问原始图片URL
- 原始URL会失效，无法长期使用
- 代理没有用，因为原链接会失效的啊可能，代理又没有用

### ✅ 正确方案：下载图片并本地存储
- 图片永久保存在 GitHub 仓库
- 不依赖原始URL
- 通过 GitHub Pages / Cloudflare Pages 提供访问
- 可配合腾讯云 EdgeOne CDN 加速

## 解决方案

### 1. 图片下载流程

```
爬虫获取排行榜 → 获取封面URL → 下载图片 → 转换为WebP → 存储到GitHub
```

### 2. 存储结构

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
│   │       └── ...
│   └── ...
└── ...
```

### 3. 访问方式

#### 方式一：GitHub Pages（免费）
```
https://your-username.github.io/wnacg-toplist-archive/images/2026/05/26/day/1_362035.webp
```

#### 方式二：Cloudflare Pages（免费，更快）
```
https://your-domain.pages.dev/images/2026/05/26/day/1_362035.webp
```

#### 方式三：腾讯云 EdgeOne CDN（最快，推荐）
```
https://cdn.your-domain.com/images/2026/05/26/day/1_362035.webp
```

### 4. 优势对比

| 方案 | 成本 | 速度 | 可靠性 | 说明 |
|------|------|------|--------|------|
| GitHub Pages | 免费 | 一般 | 高 | 适合小规模 |
| Cloudflare Pages | 免费 | 快 | 高 | 推荐 |
| 腾讯云 EdgeOne | 按量付费 | 最快 | 高 | 国内访问优化 |

### 5. 图片优化

- **格式**: WebP（比JPEG小30%）
- **质量**: 80%（平衡质量和大小）
- **尺寸**: 保持原始比例
- **缓存**: 1年（immutable）

### 6. 数据库设计

```sql
CREATE TABLE comics (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  cover_url TEXT,           -- 原始封面URL（可能会失效）
  local_cover_path TEXT,    -- 本地存储的封面路径（永久有效）
  pages INTEGER,
  upload_time TEXT
);
```

### 7. 访问逻辑

```typescript
// 1. 优先从本地获取
const localUrl = `/images/${date}/${period}/${rank}_${comicId}.webp`;
const localResponse = await fetch(localUrl);

if (localResponse.ok) {
  return localResponse; // 本地有，直接返回
}

// 2. 本地没有，从原始URL获取（fallback）
const originalUrl = await getOriginalCoverUrl(comicId);
return fetch(originalUrl); // 临时方案
```

### 8. 部署步骤

#### GitHub Pages
1. 推送代码到 GitHub
2. 在仓库设置中启用 GitHub Pages
3. 图片自动通过 GitHub Pages 提供

#### Cloudflare Pages
1. 连接 GitHub 仓库
2. 配置构建设置
3. 图片自动通过 Cloudflare Pages 提供

#### 腾讯云 EdgeOne
1. 添加加速域名
2. 配置回源到 GitHub Pages / Cloudflare Pages
3. 配置缓存规则
4. 国内访问自动加速

### 9. 注意事项

1. **存储限制**: GitHub 仓库建议 < 1GB
2. **文件数量**: 每天约200张图片，每年约73,000张
3. **压缩策略**: 使用 WebP 格式，质量80%
4. **清理策略**: 可定期清理超过1年的图片

### 10. 扩展方案

如果图片量太大，可以考虑：

1. **Cloudflare R2**: 对象存储，免出口费
2. **腾讯云 COS**: 国内访问快
3. **阿里云 OSS**: 国内访问快
4. **自建 MinIO**: 完全控制
