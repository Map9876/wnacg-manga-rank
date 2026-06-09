#!/bin/bash

# WNACG Toplist Archive 项目初始化脚本

set -e

echo "=== WNACG Toplist Archive 项目初始化 ==="

# 检查 Node.js 版本
echo "检查 Node.js 版本..."
node_version=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$node_version" -lt 18 ]; then
  echo "错误: 需要 Node.js 18 或更高版本"
  exit 1
fi
echo "Node.js 版本: $(node -v)"

# 检查 pnpm
echo "检查 pnpm..."
if ! command -v pnpm &> /dev/null; then
  echo "安装 pnpm..."
  npm install -g pnpm
fi
echo "pnpm 版本: $(pnpm -v)"

# 安装依赖
echo "安装依赖..."
pnpm install

# 创建环境变量文件
echo "创建环境变量文件..."
if [ ! -f .env ]; then
  cp .env.example .env
  echo "请编辑 .env 文件配置环境变量"
fi

# 检查 Wrangler
echo "检查 Wrangler..."
if ! command -v wrangler &> /dev/null; then
  echo "安装 Wrangler..."
  pnpm add -g wrangler
fi
echo "Wrangler 版本: $(wrangler -v)"

# 提示下一步操作
echo ""
echo "=== 初始化完成 ==="
echo ""
echo "下一步操作:"
echo "1. 编辑 .env 文件配置环境变量"
echo "2. 创建 Cloudflare 资源:"
echo "   - D1 数据库: wrangler d1 create wnacg-toplist-archive"
echo "   - KV 命名空间: wrangler kv:namespace create KV"
echo "   - 队列: wrangler queues create wnacg-toplist-queue"
echo "3. 更新 apps/crawler/wrangler.toml 配置"
echo "4. 初始化数据库: cd apps/crawler && wrangler d1 execute wnacg-toplist-archive --file=./src/schema.sql"
echo "5. 部署爬虫: cd apps/crawler && wrangler deploy"
echo "6. 推送到 GitHub 触发自动部署"
echo ""
echo "详细部署说明请参考 docs/deployment.md"
