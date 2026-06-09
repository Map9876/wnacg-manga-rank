/**
 * WNACG 排行榜爬取模块
 *
 * 参考项目:
 * - https://github.com/gwen31792/ehentai-toplist-archive (爬虫架构)
 * - https://github.com/mythic3011/venera-configs/tree/main/plugins/wnacg (页面解析)
 * - https://github.com/Pacalini/PicaComic/blob/master/lib/comic_source/built_in/ht_manga.dart (URL处理)
 */

import { getCurrentDomain } from './domain';

export interface Env {
  DB: D1Database;
  KV: KVNamespace;
}

// 排行榜类型
type PeriodType = 'day' | 'week' | 'month' | 'year';

// 漫画数据接口
interface ComicItem {
  id: number;
  title: string;
  coverUrl: string;
  pages: number;
  uploadTime: string;
  rank: number;
  periodType: PeriodType;
  listDate: string;
}

// 爬取排行榜
export async function crawlToplist(env: Env): Promise<void> {
  const domain = await getCurrentDomain(env);
  const baseUrl = `https://${domain}`;

  // 爬取所有类型的排行榜
  const periodTypes: PeriodType[] = ['day', 'week', 'month', 'year'];

  for (const periodType of periodTypes) {
    console.log(`Crawling ${periodType} toplist...`);

    // 获取前 5 页（每页约 20 个，共 100 个）
    for (let page = 1; page <= 5; page++) {
      const url = buildToplistUrl(baseUrl, periodType, page);
      console.log(`Fetching page ${page}: ${url}`);

      try {
        const items = await fetchToplistPage(url, periodType);
        await saveToDatabase(env.DB, items);
        console.log(`Saved ${items.length} items from page ${page}`);

        // 延迟避免被封
        await sleep(1000);
      } catch (error) {
        console.error(`Error fetching page ${page}:`, error);
      }
    }
  }
}

// 构建排行榜 URL
function buildToplistUrl(baseUrl: string, periodType: PeriodType, page: number): string {
  if (page === 1) {
    return `${baseUrl}/albums-favorite_ranking-type-${periodType}.html`;
  }
  return `${baseUrl}/albums-favorite_ranking-page-${page}-type-${periodType}.html`;
}

// 获取排行榜页面
async function fetchToplistPage(url: string, periodType: PeriodType): Promise<ComicItem[]> {
  const response = await fetch(url);
  const html = await response.text();

  return parseToplistHtml(html, periodType);
}

// 解析排行榜 HTML
function parseToplistHtml(html: string, periodType: PeriodType): ComicItem[] {
  const items: ComicItem[] = [];

  // 使用正则表达式解析（参考 venera-configs 和 PicaComic）
  // 匹配漫画列表项
  const comicRegex = /<li[^>]*>[\s\S]*?<div class="pic_box">[\s\S]*?<a[^>]*href="([^"]*)"[^>]*>[\s\S]*?<img[^>]*src="([^"]*)"[^>]*>[\s\S]*?<\/a>[\s\S]*?<div class="info">[\s\S]*?<div class="title">[\s\S]*?<a[^>]*title="([^"]*)"[^>]*>[\s\S]*?<\/a>[\s\S]*?<div class="info_col">([\s\S]*?)<\/div>/gi;

  let match;
  let rank = 1;

  while ((match = comicRegex.exec(html)) !== null) {
    try {
      const link = match[1];
      const coverUrl = match[2];
      const title = match[3];
      const info = match[4];

      // 提取 ID
      const idMatch = link.match(/-aid-(\d+)\.html/);
      if (!idMatch) continue;

      const id = parseInt(idMatch[1]);

      // 提取页数
      const pagesMatch = info.match(/(\d+)張/);
      const pages = pagesMatch ? parseInt(pagesMatch[1]) : 0;

      // 提取上传时间
      const timeMatch = info.match(/(\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2})/);
      const uploadTime = timeMatch ? timeMatch[1] : '';

      // 处理封面 URL
      let fullCoverUrl = coverUrl;
      if (coverUrl.startsWith('//')) {
        fullCoverUrl = `https:${coverUrl}`;
      } else if (coverUrl.startsWith('/')) {
        fullCoverUrl = `https://${new URL(url).hostname}${coverUrl}`;
      }

      items.push({
        id,
        title,
        coverUrl: fullCoverUrl,
        pages,
        uploadTime,
        rank: rank++,
        periodType,
        listDate: new Date().toISOString().split('T')[0],
      });
    } catch (error) {
      console.error('Error parsing comic item:', error);
    }
  }

  return items;
}

// 保存到数据库
async function saveToDatabase(db: D1Database, items: ComicItem[]): Promise<void> {
  for (const item of items) {
    try {
      // 插入或更新漫画信息
      await db.prepare(`
        INSERT OR REPLACE INTO comics (id, title, cover_url, pages, upload_time)
        VALUES (?, ?, ?, ?, ?)
      `).bind(item.id, item.title, item.coverUrl, item.pages, item.uploadTime).run();

      // 插入排行榜记录
      await db.prepare(`
        INSERT OR REPLACE INTO toplist_items (comic_id, rank, period_type, list_date)
        VALUES (?, ?, ?, ?)
      `).bind(item.id, item.rank, item.periodType, item.listDate).run();
    } catch (error) {
      console.error(`Error saving item ${item.id}:`, error);
    }
  }
}

// 延迟函数
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
