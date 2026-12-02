# 数据库文档

后端使用 SQLite（Node 内置 `node:sqlite`），数据库文件为 `backend/data.sqlite`，首次启动时由 `backend/db.js` 自动建表并写入种子数据，可据此重建数据库。

## 建表 SQL

```sql
CREATE TABLE yang_user (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,           -- scrypt 加密存储（salt:hash）
  nickname TEXT,
  email TEXT,
  avatar TEXT,
  created_at TEXT
);

CREATE TABLE yang_song (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  artist TEXT NOT NULL,
  album TEXT,
  duration INTEGER,
  cover TEXT,                       -- 封面文件名，存放于 images/covers/
  play_count INTEGER DEFAULT 0,
  created_at TEXT
);

CREATE TABLE yang_playlist (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  creator TEXT,
  cover TEXT,                       -- 封面文件名，存放于 images/playlists/
  tag TEXT,                         -- 分类
  description TEXT,
  play_count INTEGER DEFAULT 0,
  created_at TEXT
);

CREATE TABLE yang_comment (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  playlist_id INTEGER,              -- 关联歌单
  user_id INTEGER,                  -- 关联用户
  content TEXT,
  created_at TEXT
);
```

## 实体关联关系

- `yang_comment.playlist_id` → `yang_playlist.id`（一个歌单有多条评论）
- `yang_comment.user_id` → `yang_user.id`（一个用户可发表多条评论）

## 测试数据

| 表 | 数量 | 说明 |
| --- | --- | --- |
| yang_user | 2 | admin/admin123、yangqixuan/123456（密码均 scrypt 加密存储） |
| yang_song | 32 | Taylor Swift 歌曲（Love Story、Shake It Off、Anti-Hero 等） |
| yang_playlist | 12 | 覆盖流行/乡村/民谣/电子等分类 |
| yang_comment | 8 | 关联前几个歌单 |
