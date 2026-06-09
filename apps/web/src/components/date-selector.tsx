/**
 * 日期选择器组件
 *
 * 设计说明:
 * - 日榜: 显示最近 7 天的日期选择
 * - 周榜: 显示最近 4 周的选择
 * - 月榜: 显示最近 6 个月的选择
 * - 年榜: 显示年份选择
 */

'use client';

import { useRouter, usePathname, useSearchParams } from 'next/navigation';

interface DateSelectorProps {
  currentDate: string;
  currentPeriod: string;
}

export function DateSelector({ currentDate, currentPeriod }: DateSelectorProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleDateChange = (date: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('date', date);
    router.push(`${pathname}?${params.toString()}`);
  };

  // 根据排行榜类型生成日期选项
  const dateOptions = getDateOptions(currentPeriod, currentDate);

  return (
    <div className="flex overflow-x-auto py-2 px-2 gap-2 scrollbar-hide">
      {dateOptions.map((option) => (
        <button
          key={option.value}
          onClick={() => handleDateChange(option.value)}
          className={`flex-shrink-0 px-3 py-1.5 text-xs rounded-sm transition-colors ${
            currentDate === option.value
              ? 'bg-gray-900 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

// 获取日期选项
function getDateOptions(period: string, currentDate: string) {
  const today = new Date();
  const options: { value: string; label: string }[] = [];

  switch (period) {
    case 'day':
      // 最近 7 天
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const value = date.toISOString().split('T')[0];
        const label = i === 0 ? '今天' : i === 1 ? '昨天' : `${date.getMonth() + 1}/${date.getDate()}`;
        options.push({ value, label });
      }
      break;

    case 'week':
      // 最近 4 周
      for (let i = 0; i < 4; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - (i * 7));
        const value = date.toISOString().split('T')[0];
        const weekStart = new Date(date);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);
        const label = `${weekStart.getMonth() + 1}/${weekStart.getDate()}-${weekEnd.getMonth() + 1}/${weekEnd.getDate()}`;
        options.push({ value, label });
      }
      break;

    case 'month':
      // 最近 6 个月
      for (let i = 0; i < 6; i++) {
        const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
        const value = date.toISOString().split('T')[0];
        const label = `${date.getFullYear()}年${date.getMonth() + 1}月`;
        options.push({ value, label });
      }
      break;

    case 'year':
      // 最近 5 年
      for (let i = 0; i < 5; i++) {
        const year = today.getFullYear() - i;
        const value = `${year}-01-01`;
        const label = `${year}年`;
        options.push({ value, label });
      }
      break;
  }

  return options;
}
