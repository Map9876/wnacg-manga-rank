/**
 * WNACG 排行榜视图组件
 *
 * 设计要求:
 * - 手机友好，信息密度高
 * - 无边框、无圆角
 * - 最多一条灰色线条分隔
 * - 图片紧凑显示
 */

'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

// API 基础地址，从环境变量获取
const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'https://wnacg-toplist-crawler.hhdheuwjbgg.workers.dev';

interface ComicItem {
  id: number;
  title: string;
  coverUrl: string;
  localCoverPath?: string;
  pages: number;
  uploadTime: string;
  rank: number;
  periodType?: string;
  listDate?: string;
}

interface ToplistViewProps {
  period: string;
  date: string;
}

export function ToplistView({ period, date }: ToplistViewProps) {
  const [items, setItems] = useState<ComicItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchToplist() {
      try {
        setLoading(true);
        // 从 Cloudflare Worker API 获取数据
        const response = await fetch(`${API_BASE}/api/toplist?period=${period}&date=${date}`);
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: Failed to fetch toplist`);
        }
        const data = await response.json();
        setItems(data.items || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    }

    fetchToplist();
  }, [period, date]);

  if (loading) {
    return <LoadingGrid />;
  }

  if (error) {
    return (
      <div className="text-center py-8 text-gray-500">
        加载失败: {error}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        暂无数据
      </div>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-0">
      {items.map((item, index) => (
        <ComicCard key={item.id} item={item} index={index} />
      ))}
    </div>
  );
}

// 漫画卡片组件
function ComicCard({ item, index }: { item: ComicItem; index: number }) {
  const [imageError, setImageError] = useState(false);

  // 构建图片URL：优先本地，fallback到原始URL
  const getImageUrl = () => {
    // 如果有本地路径，使用本地路径
    if (item.localCoverPath) {
      return item.localCoverPath;
    }
    // 如果有日期信息，构建本地路径
    if (item.listDate) {
      const dateParts = item.listDate.split('-');
      return `/images/${dateParts[0]}/${dateParts[1]}/${dateParts[2]}/${item.periodType || 'day'}/${item.rank}_${item.id}.webp`;
    }
    // 最后使用原始URL（通过 Worker 代理）
    if (item.coverUrl && !item.coverUrl.startsWith('http')) {
      return `${API_BASE}${item.coverUrl}`;
    }
    return item.coverUrl;
  };

  return (
    <div
      className="relative border-b border-r border-gray-100"
      style={{
        // 交替偏移效果：奇数项向右偏移一点
        marginLeft: index % 2 === 1 ? '2px' : '0',
      }}
    >
      {/* 排名标签 */}
      <div className="absolute top-0 left-0 z-10 bg-black bg-opacity-70 text-white text-xs px-1 py-0.5">
        {item.rank}
      </div>

      {/* 封面图片 */}
      <div className="relative aspect-[3/4] overflow-hidden">
        {imageError ? (
          <div className="w-full h-full bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400 text-xs">无封面</span>
          </div>
        ) : (
          <Image
            src={getImageUrl()}
            alt={item.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 33vw, 25vw"
            onError={() => setImageError(true)}
            unoptimized
          />
        )}
      </div>

      {/* 标题 */}
      <div className="p-1">
        <h3 className="text-xs text-gray-900 line-clamp-2 leading-tight">
          {item.title}
        </h3>
        <div className="text-[10px] text-gray-500 mt-0.5">
          {item.pages}张 · {item.uploadTime}
        </div>
      </div>
    </div>
  );
}

// 加载网格
function LoadingGrid() {
  return (
    <div className="grid grid-cols-3 gap-0">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="border-b border-r border-gray-100">
          <div className="aspect-[3/4] bg-gray-100 animate-pulse" />
          <div className="p-1">
            <div className="h-3 bg-gray-100 rounded animate-pulse mb-1" />
            <div className="h-2 bg-gray-100 rounded animate-pulse w-2/3" />
          </div>
        </div>
      ))}
    </div>
  );
}
