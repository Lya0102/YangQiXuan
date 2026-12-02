/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：歌曲相关接口（列表 / 详情 / 搜索，及后台增删改查）
 */
const express = require('express');
const { yangGetDb } = require('../db');
const { yangAuthMiddleware } = require('../auth');

const router = express.Router();
const db = yangGetDb();

// 列表：GET /api/song/list?page=1&size=10&tag=&sort=
router.get('/list', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = (req.query.kw || '').trim();
  const offset = (page - 1) * size;

  let where = '';
  const params = [];
  if (kw) {
    where = 'WHERE name LIKE ? OR artist LIKE ? OR album LIKE ?';
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }

  const total = db.prepare(`SELECT COUNT(*) AS c FROM yang_song ${where}`).get(...params).c;
  const list = db
    .prepare(`SELECT * FROM yang_song ${where} ORDER BY play_count DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);

  res.json({ code: 0, message: 'ok', data: { total, list, page, size } });
});

// 详情：GET /api/song/detail?id=3
router.get('/detail', (req, res) => {
  const id = parseInt(req.query.id);
  const song = db.prepare('SELECT * FROM yang_song WHERE id = ?').get(id);
  if (!song) return res.json({ code: 404, message: '歌曲不存在', data: null });
  res.json({ code: 0, message: 'ok', data: song });
});

// 搜索：GET /api/song/search?kw=xxx&page=1&size=10
router.get('/search', (req, res) => {
  const kw = (req.query.kw || '').trim();
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const offset = (page - 1) * size;
  if (!kw) return res.json({ code: 0, message: 'ok', data: { total: 0, list: [] } });

  const total = db
    .prepare('SELECT COUNT(*) AS c FROM yang_song WHERE name LIKE ? OR artist LIKE ? OR album LIKE ?')
    .get(`%${kw}%`, `%${kw}%`, `%${kw}%`).c;
  const list = db
    .prepare('SELECT * FROM yang_song WHERE name LIKE ? OR artist LIKE ? OR album LIKE ? ORDER BY play_count DESC LIMIT ? OFFSET ?')
    .all(`%${kw}%`, `%${kw}%`, `%${kw}%`, size, offset);

  res.json({ code: 0, message: 'ok', data: { total, list, page, size } });
});

// 新增：POST /api/song （需登录）
router.post('/', yangAuthMiddleware, (req, res) => {
  const { name, artist, album, duration, cover, play_count } = req.body || {};
  if (!name || !artist) return res.json({ code: 400, message: '歌名与歌手不能为空', data: null });
  const info = db
    .prepare('INSERT INTO yang_song (name, artist, album, duration, cover, play_count, created_at) VALUES (?,?,?,?,?,?,?)')
    .run(name, artist, album || '', parseInt(duration) || 0, cover || '', parseInt(play_count) || 0, new Date().toISOString());
  res.json({ code: 0, message: '新增成功', data: { id: info.lastInsertRowid } });
});

// 修改：PUT /api/song/:id （需登录）
router.put('/:id', yangAuthMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const { name, artist, album, duration, cover, play_count } = req.body || {};
  const info = db
    .prepare('UPDATE yang_song SET name=?, artist=?, album=?, duration=?, cover=?, play_count=? WHERE id=?')
    .run(name, artist, album || '', parseInt(duration) || 0, cover || '', parseInt(play_count) || 0, id);
  res.json({ code: info.changes ? 0 : 404, message: info.changes ? '修改成功' : '歌曲不存在', data: null });
});

// 删除：DELETE /api/song/:id （需登录）
router.delete('/:id', yangAuthMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const info = db.prepare('DELETE FROM yang_song WHERE id = ?').run(id);
  res.json({ code: info.changes ? 0 : 404, message: info.changes ? '删除成功' : '歌曲不存在', data: null });
});

module.exports = router;
