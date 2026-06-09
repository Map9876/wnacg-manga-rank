/**
 * WNACG 域名处理模块
 *
 * 参考项目:
 * - https://github.com/hymbz/ComicReadScript/blob/master/scripts/plugin/siteUrl.ts
 * - https://github.com/mythic3011/venera-configs/tree/main/plugins/wnacg
 */

export interface Env {
  KV: KVNamespace;
}

// 从发布页获取最新域名
export async function updateDomain(env: Env): Promise<string[]> {
  const publishPageUrl = 'https://wnacg01.link/';

  try {
    const response = await fetch(publishPageUrl);
    const html = await response.text();

    // 解析页面中的链接，提取域名
    const domains: string[] = [];
    const seenDomains = new Set<string>();

    // 匹配所有链接
    const linkRegex = /href=["']([^"']+)/gi;
    let match;

    while ((match = linkRegex.exec(html)) !== null) {
      const href = match[1];

      try {
        const url = new URL(href);
        const domain = url.hostname;

        // 过滤条件
        if (
          domain &&
          domain.includes('.') &&
          !domain.includes('wn01.link') &&
          !domain.includes('wnacg01.link') &&
          !domain.includes('google.cn') &&
          !domain.includes('cdn-cgi') &&
          !seenDomains.has(domain)
        ) {
          domains.push(domain);
          seenDomains.add(domain);
        }
      } catch {
        // 忽略无效 URL
      }
    }

    // 也从 <i> 标签中提取域名（参考 ComicReadScript）
    const iTagRegex = /<i[^>]*>([^<]+)<\/i>/gi;
    while ((match = iTagRegex.exec(html)) !== null) {
      const text = match[1].trim();
      if (text.includes('.') && !seenDomains.has(text)) {
        domains.push(text);
        seenDomains.add(text);
      }
    }

    // 保存到 KV
    if (domains.length > 0) {
      await env.KV.put('wnacg_domains', JSON.stringify(domains));
      console.log(`Updated domains: ${domains.join(', ')}`);
    }

    return domains;
  } catch (error) {
    console.error('Failed to update domains:', error);
    return [];
  }
}

// 获取当前域名
export async function getCurrentDomain(env: Env): Promise<string> {
  // 先从 KV 获取
  const domainsJson = await env.KV.get('wnacg_domains');
  if (domainsJson) {
    const domains = JSON.parse(domainsJson);
    if (domains.length > 0) {
      return domains[0];
    }
  }

  // 如果没有，尝试更新
  const domains = await updateDomain(env);
  if (domains.length > 0) {
    return domains[0];
  }

  // 默认域名
  return 'www.wn04.cfd';
}
