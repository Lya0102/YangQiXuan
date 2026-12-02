/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：SQLite 数据库初始化、建表与种子数据（使用 Node 内置 node:sqlite）
 */
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const { yangHashPassword } = require('./auth');

const yangDbPath = path.join(__dirname, 'data.sqlite');
const yangDb = new DatabaseSync(yangDbPath);

// 开启外键约束
yangDb.exec('PRAGMA foreign_keys = ON;');

// ---------- 建表（表名以本人姓拼音 yang 开头） ----------
function yangInitTables() {
  yangDb.exec(`
    CREATE TABLE IF NOT EXISTS yang_user (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      nickname TEXT,
      email TEXT,
      avatar TEXT,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS yang_song (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      artist TEXT NOT NULL,
      album TEXT,
      duration INTEGER,
      cover TEXT,
      play_count INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS yang_playlist (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      creator TEXT,
      cover TEXT,
      tag TEXT,
      description TEXT,
      play_count INTEGER DEFAULT 0,
      created_at TEXT
    );

    CREATE TABLE IF NOT EXISTS yang_comment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      playlist_id INTEGER,
      user_id INTEGER,
      content TEXT,
      created_at TEXT
    );
  `);
}

// ---------- 种子数据 ----------
function yangSeed() {
  const userCount = yangDb.prepare('SELECT COUNT(*) AS c FROM yang_user').get().c;
  if (userCount > 0) return;

  const now = new Date().toISOString();
  const insertUser = yangDb.prepare(
    'INSERT INTO yang_user (username, password, nickname, email, avatar, created_at) VALUES (?,?,?,?,?,?)'
  );
  insertUser.run('admin', yangHashPassword('admin123'), '管理员', 'admin@music.com', '', now);
  insertUser.run('yangqixuan', yangHashPassword('123456'), '杨祺轩', 'yangqixuan@music.com', '', now);

  // 歌曲（cover 为本地图片文件名，存放于 images/covers/ 下）
  const songs = [
    ['Love Story', 'Taylor Swift', 'Fearless', 236, 'cover_1.jpg', 98213000],
    ['You Belong with Me', 'Taylor Swift', 'Fearless', 232, 'cover_2.jpg', 89045000],
    ['Shake It Off', 'Taylor Swift', '1989', 219, 'cover_3.jpg', 87650000],
    ['Blank Space', 'Taylor Swift', '1989', 231, 'cover_4.jpg', 81234000],
    ['Style', 'Taylor Swift', '1989', 231, 'cover_5.jpg', 76102000],
    ['Bad Blood', 'Taylor Swift', '1989', 211, 'cover_6.jpg', 73321000],
    ['Wildest Dreams', 'Taylor Swift', '1989', 220, 'cover_7.jpg', 71234000],
    ['Cruel Summer', 'Taylor Swift', 'Lover', 178, 'cover_8.jpg', 66543000],
    ['Lover', 'Taylor Swift', 'Lover', 221, 'cover_9.jpg', 65430000],
    ['You Need to Calm Down', 'Taylor Swift', 'Lover', 171, 'cover_10.jpg', 62345000],
    ['The Man', 'Taylor Swift', 'Lover', 190, 'cover_11.jpg', 60123000],
    ['Cardigan', 'Taylor Swift', 'Folklore', 239, 'cover_12.jpg', 54321000],
    ['Exile', 'Taylor Swift', 'Folklore', 286, 'cover_13.jpg', 53421000],
    ['Willow', 'Taylor Swift', 'Evermore', 214, 'cover_14.jpg', 52340000],
    ['Champagne Problems', 'Taylor Swift', 'Evermore', 244, 'cover_15.jpg', 51234000],
    ['Anti-Hero', 'Taylor Swift', 'Midnights', 200, 'cover_16.jpg', 48123000],
    ['Lavender Haze', 'Taylor Swift', 'Midnights', 202, 'cover_17.jpg', 45678000],
    ['Karma', 'Taylor Swift', 'Midnights', 204, 'cover_18.jpg', 45123000],
    ['Maroon', 'Taylor Swift', 'Midnights', 218, 'cover_19.jpg', 44321000],
    ['Midnight Rain', 'Taylor Swift', 'Midnights', 174, 'cover_20.jpg', 43210000],
    ['Fortnight', 'Taylor Swift', 'The Tortured Poets Department', 228, 'cover_21.jpg', 41023000],
    ['I Can Do It with a Broken Heart', 'Taylor Swift', 'The Tortured Poets Department', 218, 'cover_22.jpg', 39820000],
    ['Down Bad', 'Taylor Swift', 'The Tortured Poets Department', 261, 'cover_23.jpg', 39214000],
    ['All Too Well', 'Taylor Swift', 'Red', 329, 'cover_24.jpg', 38760000],
    ['I Knew You Were Trouble', 'Taylor Swift', 'Red', 220, 'cover_25.jpg', 33214000],
    ['We Are Never Ever Getting Back Together', 'Taylor Swift', 'Red', 193, 'cover_26.jpg', 32145000],
    ['22', 'Taylor Swift', 'Red', 232, 'cover_27.jpg', 31234000],
    ['Delicate', 'Taylor Swift', 'Reputation', 232, 'cover_28.jpg', 28930000],
    ['Look What You Made Me Do', 'Taylor Swift', 'Reputation', 212, 'cover_29.jpg', 21345000],
    ['End Game', 'Taylor Swift', 'Reputation', 244, 'cover_30.jpg', 21034000],
    ['Back to December', 'Taylor Swift', 'Speak Now', 293, 'cover_31.jpg', 12345000],
    ['Enchanted', 'Taylor Swift', 'Speak Now', 353, 'cover_32.jpg', 9876000],
  ];

  const insertSong = yangDb.prepare(
    'INSERT INTO yang_song (name, artist, album, duration, cover, play_count, created_at) VALUES (?,?,?,?,?,?,?)'
  );
  songs.forEach((s, i) => {
    insertSong.run(s[0], s[1], s[2], s[3], s[4], s[5], new Date(Date.now() - i * 86400000).toISOString());
  });

  // 歌单（cover 存放于 images/playlists/ 下）
  const playlists = [
    ['霉霉精选珍藏', '云音乐官方', 'playlist_1.jpg', '流行', 'Taylor Swift 出道至今最经典的单曲合集，百听不厌。', 98213000],
    ['1989 流行巅峰', '云音乐官方', 'playlist_2.jpg', '流行', '从乡村到流行的华丽转身，一张封神。', 89045000],
    ['Lover 浪漫粉彩', '甜蜜电台', 'playlist_3.jpg', '流行', '甜到冒泡的恋爱宣言，粉红色的一天。', 76540000],
    ['Red 炽热回忆', '霉粉后援会', 'playlist_4.jpg', '流行', '关于爱与失去的炽热书写，红了眼眶。', 67890000],
    ['Folklore 民谣梦境', '音乐发烧友', 'playlist_5.jpg', '民谣', '疫情时期的诗意民谣，静谧治愈。', 8765000],
    ['Evermore 冬日续章', '冬日限定', 'playlist_6.jpg', '民谣', '篝火、毛衣与无尽故事的冬日姊妹篇。', 6543000],
    ['Fearless 无畏时光', '岁月留声机', 'playlist_7.jpg', '乡村', '无畏的年少，回不去的青春。', 5432000],
    ['首张同名专辑', '乡村电台', 'playlist_8.jpg', '乡村', '那个抱着吉他唱乡村的女孩，梦开始的地方。', 3214000],
    ['Speak Now 青春告白', '青春纪念册', 'playlist_9.jpg', '乡村', '独立写下的青春情书，勇敢说出爱。', 4567000],
    ['Reputation 暗黑蛇女', '黑化研究所', 'playlist_10.jpg', '电子', '名誉之战，暗黑气场全开。', 2345000],
    ['Midnights 午夜梦回', '午夜主播', 'playlist_11.jpg', '电子', '十三个失眠的午夜，写成的一张专辑。', 3456000],
    ['TTPD 诗人时代', '文学社', 'playlist_12.jpg', '流行', '痛彻心扉的诗人告白，字字诛心。', 12340000],
  ];

  const insertPlaylist = yangDb.prepare(
    'INSERT INTO yang_playlist (name, creator, cover, tag, description, play_count, created_at) VALUES (?,?,?,?,?,?,?)'
  );
  playlists.forEach((p, i) => {
    insertPlaylist.run(p[0], p[1], p[2], p[3], p[4], p[5], new Date(Date.now() - i * 43200000).toISOString());
  });

  // 评论（针对歌单）
  const comments = [
    [1, 2, '这个歌单太棒了，每首都好听！'],
    [1, 1, '循环播放根本停不下来。'],
    [2, 2, '民谣总是能唱到心里去。'],
    [3, 1, '燃起来了，收藏！'],
    [4, 2, '戴上耳机就是另一个世界。'],
    [6, 1, '治愈系永远的神。'],
    [8, 2, '学习必备，效率翻倍。'],
    [10, 1, '全是回忆杀啊。'],
  ];
  const insertComment = yangDb.prepare(
    'INSERT INTO yang_comment (playlist_id, user_id, content, created_at) VALUES (?,?,?,?)'
  );
  comments.forEach((c, i) => {
    insertComment.run(c[0], c[1], c[2], new Date(Date.now() - i * 3600000).toISOString());
  });
}

function yangGetDb() {
  return yangDb;
}

// 初始化
yangInitTables();
yangSeed();

module.exports = { yangGetDb };
