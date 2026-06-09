/**
 * WNACG Toplist Archive - 主页面
 *
 * 参考项目: https://github.com/gwen31792/ehentai-toplist-archive
 *
 * 设计要求:
 * - 手机友好，信息密度高
 * - 无边框、无圆角
 * - 最多一条灰色线条分隔
 * - 图片紧凑显示
 */

'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ToplistView } from '@/components/toplist-view';
import { PeriodSelector } from '@/components/period-selector';
import { DateSelector } from '@/components/date-selector';

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingSkeleton />}>
      <HomePageContent />
    </Suspense>
  );
}

function HomePageContent() {
  const searchParams = useSearchParams();
  const period = searchParams.get('period') || 'day';
  const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-white">
      {/* 头部导航 */}
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="px-2 py-2">
          <h1 className="text-lg font-bold text-gray-900">WNACG 排行榜</h1>
        </div>

        {/* 排行榜类型选择 */}
        <PeriodSelector currentPeriod={period} />

        {/* 日期选择 */}
        <DateSelector currentDate={date} currentPeriod={period} />
      </header>

      {/* 排行榜内容 */}
      <main className="px-1 py-2">
        <ToplistView period={period} date={date} />
      </main>
    </div>
  );
}

// 加载骨架屏
function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="px-2 py-2">
          <h1 className="text-lg font-bold text-gray-900">WNACG 排行榜</h1>
        </div>
      </header>
      <main className="px-1 py-2">
        <div className="grid grid-cols-3 gap-0">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] bg-gray-100 animate-pulse" />
          ))}
        </div>
      </main>
    </div>
  );
}
