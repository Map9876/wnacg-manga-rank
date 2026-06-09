-- WNACG Toplist Archive 数据库 Schema

-- 漫画信息表
CREATE TABLE IF NOT EXISTS comics (
  id INTEGER PRIMARY KEY,
  title TEXT NOT NULL,
  cover_url TEXT,           -- 原始封面URL（可能会失效）
  local_cover_path TEXT,    -- 本地存储的封面路径（永久有效）
  pages INTEGER,
  upload_time TEXT,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 排行榜记录表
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

-- 索引
CREATE INDEX IF NOT EXISTS idx_toplist_items_date ON toplist_items(list_date);
CREATE INDEX IF NOT EXISTS idx_toplist_items_period ON toplist_items(period_type);
CREATE INDEX IF NOT EXISTS idx_toplist_items_comic ON toplist_items(comic_id);

-- 域名缓存表
CREATE TABLE IF NOT EXISTS domain_cache (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  domains TEXT NOT NULL,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

-- 按年分表（参考 ehentai-toplist-archive）
CREATE TABLE IF NOT EXISTS toplist_items_2026 (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  comic_id INTEGER NOT NULL,
  rank INTEGER NOT NULL,
  period_type TEXT NOT NULL CHECK(period_type IN ('day', 'week', 'month', 'year')),
  list_date TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (comic_id) REFERENCES comics(id),
  UNIQUE(comic_id, period_type, list_date)
);

CREATE INDEX IF NOT EXISTS idx_toplist_items_2026_date ON toplist_items_2026(list_date);
CREATE INDEX IF NOT EXISTS idx_toplist_items_2026_period ON toplist_items_2026(period_type);
CREATE INDEX IF NOT EXISTS idx_toplist_items_2026_comic ON toplist_items_2026(comic_id);
