/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：歌单相关接口（列表 / 详情 / 搜索 / 歌曲，及后台增删改查）
 */
const express = require('express');
const { yangGetDb } = require('../db');
const { yangAuthMiddleware } = require('../auth');

const router = express.Router();
const db = yangGetDb();

// 列表：GET /api/playlist/list?page=1&size=8&tag=华语
router.get('/list', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 8;
  const tag = (req.query.tag || '').trim();
  const offset = (page - 1) * size;

  let where = '';
  const params = [];
  if (tag && tag !== '全部') {
    where = 'WHERE tag = ?';
    params.push(tag);
  }

  const total = db.prepare(`SELECT COUNT(*) AS c FROM yang_playlist ${where}`).get(...params).c;
  const list = db
    .prepare(`SELECT * FROM yang_playlist ${where} ORDER BY play_count DESC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);

  res.json({ code: 0, message: 'ok', data: { total, list, page, size } });
});

// 详情：GET /api/playlist/detail?id=3 （含歌单歌曲列表）
router.get('/detail', (req, res) => {
  const id = parseInt(req.query.id);
  const playlist = db.prepare('SELECT * FROM yang_playlist WHERE id = ?').get(id);
  if (!playlist) return res.json({ code: 404, message: '歌单不存在', data: null });
  // 歌单歌曲：演示用取前 10 首
  const songs = db.prepare('SELECT * FROM yang_song ORDER BY play_count DESC LIMIT 10').all();
  res.json({ code: 0, message: 'ok', data: { ...playlist, songs } });
});

// 搜索：GET /api/playlist/search?kw=xxx&page=1&size=8
router.get('/search', (req, res) => {
  const kw = (req.query.kw || '').trim();
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 8;
  const offset = (page - 1) * size;
  if (!kw) return res.json({ code: 0, message: 'ok', data: { total: 0, list: [] } });

  const total = db.prepare('SELECT COUNT(*) AS c FROM yang_playlist WHERE name LIKE ? OR tag LIKE ? OR description LIKE ?')
    .get(`%${kw}%`, `%${kw}%`, `%${kw}%`).c;
  const list = db.prepare('SELECT * FROM yang_playlist WHERE name LIKE ? OR tag LIKE ? OR description LIKE ? ORDER BY play_count DESC LIMIT ? OFFSET ?')
    .all(`%${kw}%`, `%${kw}%`, `%${kw}%`, size, offset);

  res.json({ code: 0, message: 'ok', data: { total, list, page, size } });
});

// 新增：POST /api/playlist （需登录）
router.post('/', yangAuthMiddleware, (req, res) => {
  const { name, creator, cover, tag, description, play_count } = req.body || {};
  if (!name) return res.json({ code: 400, message: '歌单名称不能为空', data: null });
  const info = db
    .prepare('INSERT INTO yang_playlist (name, creator, cover, tag, description, play_count, created_at) VALUES (?,?,?,?,?,?,?)')
    .run(name, creator || '', cover || '', tag || '', description || '', parseInt(play_count) || 0, new Date().toISOString());
  res.json({ code: 0, message: '新增成功', data: { id: info.lastInsertRowid } });
});

// 修改：PUT /api/playlist/:id （需登录）
router.put('/:id', yangAuthMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const { name, creator, cover, tag, description, play_count } = req.body || {};
  const info = db
    .prepare('UPDATE yang_playlist SET name=?, creator=?, cover=?, tag=?, description=?, play_count=? WHERE id=?')
    .run(name, creator || '', cover || '', tag || '', description || '', parseInt(play_count) || 0, id);
  res.json({ code: info.changes ? 0 : 404, message: info.changes ? '修改成功' : '歌单不存在', data: null });
});

// 删除：DELETE /api/playlist/:id （需登录）
router.delete('/:id', yangAuthMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const info = db.prepare('DELETE FROM yang_playlist WHERE id = ?').run(id);
  res.json({ code: info.changes ? 0 : 404, message: info.changes ? '删除成功' : '歌单不存在', data: null });
});

module.exports = router;
