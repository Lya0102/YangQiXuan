/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：评论相关接口（列表 / 发布，及后台评论管理）
 */
const express = require('express');
const { yangGetDb } = require('../db');
const { yangAuthMiddleware } = require('../auth');

const router = express.Router();
const db = yangGetDb();

// 列表：GET /api/comment/list?playlistId=1
router.get('/list', (req, res) => {
  const playlistId = parseInt(req.query.playlistId) || 0;
  let list;
  if (playlistId) {
    list = db.prepare(
      `SELECT c.*, u.nickname, u.username FROM yang_comment c
       LEFT JOIN yang_user u ON c.user_id = u.id
       WHERE c.playlist_id = ? ORDER BY c.id DESC`
    ).all(playlistId);
  } else {
    list = db.prepare(
      `SELECT c.*, u.nickname, u.username FROM yang_comment c
       LEFT JOIN yang_user u ON c.user_id = u.id ORDER BY c.id DESC LIMIT 100`
    ).all();
  }
  res.json({ code: 0, message: 'ok', data: list });
});

// 发布：POST /api/comment （需登录）
router.post('/', yangAuthMiddleware, (req, res) => {
  const { playlist_id, content } = req.body || {};
  if (!playlist_id || !content) return res.json({ code: 400, message: '评论内容不能为空', data: null });
  db.prepare('INSERT INTO yang_comment (playlist_id, user_id, content, created_at) VALUES (?,?,?,?)')
    .run(parseInt(playlist_id), req.yangUid, content, new Date().toISOString());
  res.json({ code: 0, message: '评论成功', data: null });
});

// 删除：DELETE /api/comment/:id （需登录，后台管理）
router.delete('/:id', yangAuthMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const info = db.prepare('DELETE FROM yang_comment WHERE id = ?').run(id);
  res.json({ code: info.changes ? 0 : 404, message: info.changes ? '删除成功' : '评论不存在', data: null });
});

module.exports = router;
