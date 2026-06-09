/**
 * WNACG Toplist Archive - Cloudflare Worker 爬虫入口
 *
 * 参考项目: https://github.com/gwen31792/ehentai-toplist-archive
 */

export interface Env {
  DB: D1Database;
  QUEUE: Queue;
  KV: KVNamespace;
}

// 队列消息类型
const CRAWL_QUEUE_MESSAGE = 'crawl-toplist';
const UPDATE_DOMAIN_MESSAGE = 'update-domain';

// CORS 头
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

// 定时任务入口
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // 处理 CORS 预检请求
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    // API 路由
    if (url.pathname === '/api/toplist') {
      return handleToplistRequest(url, env);
    }

    // 健康检查
    if (url.pathname === '/api/health') {
      return new Response(JSON.stringify({ status: 'ok' }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    return new Response('Not Found', { status: 404 });
  },

  async scheduled(controller: ScheduledController, env: Env): Promise<void> {
    switch (controller.cron) {
      case '0 1 * * *':    // 每天凌晨 1 点 - 爬取排行榜
        await env.QUEUE.send(CRAWL_QUEUE_MESSAGE);
        break;
      case '0 */6 * * *':  // 每 6 小时 - 更新域名
        await env.QUEUE.send(UPDATE_DOMAIN_MESSAGE);
        break;
    }
  },

  async queue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      switch (message.body) {
        case CRAWL_QUEUE_MESSAGE:
          await handleToplistCrawling(env);
          break;
        case UPDATE_DOMAIN_MESSAGE:
          await handleDomainUpdate(env);
          break;
      }
      message.ack();
    }
  },
};

// 处理排行榜爬取
async function handleToplistCrawling(env: Env): Promise<void> {
  const { crawlToplist } = await import('./crawl-toplist');
  await crawlToplist(env);
}

// 处理域名更新
async function handleDomainUpdate(env: Env): Promise<void> {
  const { updateDomain } = await import('./domain');
  await updateDomain(env);
}

// 处理排行榜 API 请求
async function handleToplistRequest(url: URL, env: Env): Promise<Response> {
  const period = url.searchParams.get('period') || 'day';
  const date = url.searchParams.get('date');

  try {
    let query;
    let params;

    if (date) {
      // 获取指定日期的排行榜
      query = `
        SELECT c.id, c.title, c.cover_url, c.local_cover_path, c.pages, c.upload_time,
               t.rank, t.period_type, t.list_date
        FROM toplist_items t
        JOIN comics c ON t.comic_id = c.id
        WHERE t.period_type = ? AND t.list_date = ?
        ORDER BY t.rank ASC
      `;
      params = [period, date];
    } else {
      // 获取最新日期的排行榜
      query = `
        SELECT c.id, c.title, c.cover_url, c.local_cover_path, c.pages, c.upload_time,
               t.rank, t.period_type, t.list_date
        FROM toplist_items t
        JOIN comics c ON t.comic_id = c.id
        WHERE t.period_type = ? AND t.list_date = (
          SELECT MAX(list_date) FROM toplist_items WHERE period_type = ?
        )
        ORDER BY t.rank ASC
      `;
      params = [period, period];
    }

    const result = await env.DB.prepare(query).bind(...params).all();

    return new Response(JSON.stringify(result.results || []), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching toplist:', error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }
}
