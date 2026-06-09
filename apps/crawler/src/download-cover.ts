/**
 * WNACG 封面图片下载模块
 *
 * 设计思路:
 * 1. 爬取排行榜时同时下载封面图片
 * 2. 图片存储在 GitHub 仓库的 images/ 目录
 * 3. 通过 GitHub Pages 或 Cloudflare Pages 提供访问
 * 4. 可配合腾讯云 EdgeOne CDN 加速
 *
 * 图片存储结构:
 * images/
 *   2026/
 *     05/
 *       26/
 *         day/
 *           1_362035.webp    # 排名_漫画ID.webp
 *           2_362036.webp
 *         week/
 *         month/
 *         year/
 */

export interface Env {
  DB: D1Database;
  GITHUB_TOKEN: string;
  GITHUB_REPO: string; // owner/repo
}

interface DownloadTask {
  comicId: number;
  rank: number;
  coverUrl: string;
  periodType: string;
  listDate: string;
}

// 下载封面图片并保存到本地
export async function downloadCoverImages(env: Env, tasks: DownloadTask[]): Promise<void> {
  const batchSize = 5; // 并发下载数

  for (let i = 0; i < tasks.length; i += batchSize) {
    const batch = tasks.slice(i, i + batchSize);
    await Promise.all(batch.map(task => downloadSingleCover(env, task)));

    // 批次间延迟
    if (i + batchSize < tasks.length) {
      await sleep(1000);
    }
  }
}

// 下载单个封面图片
async function downloadSingleCover(env: Env, task: DownloadTask): Promise<string | null> {
  try {
    // 1. 下载图片
    const response = await fetch(task.coverUrl, {
      headers: {
        'Referer': 'https://www.wn04.cfd/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      },
    });

    if (!response.ok) {
      console.error(`Failed to download cover for ${task.comicId}: ${response.status}`);
      return null;
    }

    const imageBuffer = await response.arrayBuffer();
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    // 2. 转换为 WebP 格式（节省空间）
    // 注意：Cloudflare Workers 不支持 sharp，需要在 GitHub Actions 中处理
    // 这里先保存原始格式

    // 3. 生成存储路径
    const dateParts = task.listDate.split('-');
    const imagePath = `images/${dateParts[0]}/${dateParts[1]}/${dateParts[2]}/${task.periodType}/${task.rank}_${task.comicId}.jpg`;

    // 4. 保存到本地文件系统（GitHub Actions 环境）
    // 在 Cloudflare Workers 中，需要通过 GitHub API 提交文件
    await saveToGitHub(env, imagePath, imageBuffer, contentType);

    // 5. 更新数据库中的图片路径
    await updateComicImagePath(env.DB, task.comicId, imagePath);

    console.log(`Downloaded cover for comic ${task.comicId}: ${imagePath}`);
    return imagePath;
  } catch (error) {
    console.error(`Error downloading cover for ${task.comicId}:`, error);
    return null;
  }
}

// 通过 GitHub API 保存文件
async function saveToGitHub(env: Env, path: string, content: ArrayBuffer, contentType: string): Promise<void> {
  const [owner, repo] = env.GITHUB_REPO.split('/');
  const base64Content = arrayBufferToBase64(content);

  // 检查文件是否已存在
  const existingFile = await getGitHubFile(env, path);
  if (existingFile) {
    // 文件已存在，跳过
    return;
  }

  // 创建新文件
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;
  const response = await fetch(url, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${env.GITHUB_TOKEN}`,
      'Content-Type': 'application/json',
      'User-Agent': 'WNACG-Toplist-Archive',
    },
    body: JSON.stringify({
      message: `Add cover image: ${path}`,
      content: base64Content,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to save to GitHub: ${error}`);
  }
}

// 获取 GitHub 文件信息
async function getGitHubFile(env: Env, path: string): Promise<any | null> {
  const [owner, repo] = env.GITHUB_REPO.split('/');
  const url = `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `token ${env.GITHUB_TOKEN}`,
      'User-Agent': 'WNACG-Toplist-Archive',
    },
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Failed to get file from GitHub: ${response.status}`);
  }

  return response.json();
}

// 更新数据库中的图片路径
async function updateComicImagePath(db: D1Database, comicId: number, imagePath: string): Promise<void> {
  await db.prepare(`
    UPDATE comics SET local_cover_path = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).bind(imagePath, comicId).run();
}

// ArrayBuffer 转 Base64
function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// 延迟函数
function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
