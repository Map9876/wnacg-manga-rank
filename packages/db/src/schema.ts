/**
 * WNACG Toplist Archive - 数据库 Schema
 *
 * 参考项目: https://github.com/gwen31792/ehentai-toplist-archive
 */

export interface Comic {
  id: number;
  title: string;
  cover_url: string;        // 原始封面URL（可能会失效）
  local_cover_path: string; // 本地存储的封面路径（永久有效）
  pages: number;
  upload_time: string;
  created_at: string;
  updated_at: string;
}

export interface ToplistItem {
  id: number;
  comic_id: number;
  rank: number;
  period_type: 'day' | 'week' | 'month' | 'year';
  list_date: string; // YYYY-MM-DD
  created_at: string;
}

export interface DomainCache {
  id: number;
  domains: string; // JSON array
  updated_at: string;
}

// SQL 创建语句
export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS comics (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    cover_url TEXT,
    pages INTEGER,
    upload_time TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS toplist_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    comic_id INTEGER NOT NULL,
    rank INTEGER NOT NULL,
    period_type TEXT NOT NULL CHECK(period_type IN ('day', 'week', 'month', 'year')),
    list_date TEXT NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (comic_id) REFERENCES comics(id),
    UNIQUE(comic_id, period_type, list_date)
  );

  CREATE INDEX IF NOT EXISTS idx_toplist_items_date ON toplist_items(list_date);
  CREATE INDEX IF NOT EXISTS idx_toplist_items_period ON toplist_items(period_type);
  CREATE INDEX IF NOT EXISTS idx_toplist_items_comic ON toplist_items(comic_id);

  CREATE TABLE IF NOT EXISTS domain_cache (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    domains TEXT NOT NULL,
    updated_at TEXT DEFAULT CURRENT_TIMESTAMP
  );
`;

// 按年分表的 SQL（参考 ehentai-toplist-archive）
export function getToplistItemsTableByYear(year: number): string {
  return `toplist_items_${year}`;
}

export function createToplistItemsTableSQL(year: number): string {
  const tableName = getToplistItemsTableByYear(year);
  return `
    CREATE TABLE IF NOT EXISTS ${tableName} (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      comic_id INTEGER NOT NULL,
      rank INTEGER NOT NULL,
      period_type TEXT NOT NULL CHECK(period_type IN ('day', 'week', 'month', 'year')),
      list_date TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (comic_id) REFERENCES comics(id),
      UNIQUE(comic_id, period_type, list_date)
    );

    CREATE INDEX IF NOT EXISTS idx_${tableName}_date ON ${tableName}(list_date);
    CREATE INDEX IF NOT EXISTS idx_${tableName}_period ON ${tableName}(period_type);
    CREATE INDEX IF NOT EXISTS idx_${tableName}_comic ON ${tableName}(comic_id);
  `;
}
