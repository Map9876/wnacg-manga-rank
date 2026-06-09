/**
 * 排行榜类型选择器组件
 */

'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

interface PeriodSelectorProps {
  currentPeriod: string;
}

const periods = [
  { value: 'day', label: '日榜' },
  { value: 'week', label: '周榜' },
  { value: 'month', label: '月榜' },
  { value: 'year', label: '年榜' },
];

export function PeriodSelector({ currentPeriod }: PeriodSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handlePeriodChange = (period: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('period', period);

    // 对于年榜，重置日期为当年第一天
    if (period === 'year') {
      const year = new Date().getFullYear();
      params.set('date', `${year}-01-01`);
    }

    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex border-b border-gray-200">
      {periods.map((period) => (
        <button
          key={period.value}
          onClick={() => handlePeriodChange(period.value)}
          className={`flex-1 py-2 text-sm font-medium transition-colors ${
            currentPeriod === period.value
              ? 'text-gray-900 border-b-2 border-gray-900'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {period.label}
        </button>
      ))}
    </div>
  );
}
