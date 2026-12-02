/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：用户相关接口（注册 / 登录 / 个人信息，及后台用户管理）
 */
const express = require('express');
const { yangGetDb } = require('../db');
const {
  yangHashPassword,
  yangVerifyPassword,
  yangSignToken,
  yangAuthMiddleware,
} = require('../auth');

const router = express.Router();
const db = yangGetDb();

// 注册：POST /api/user/register
router.post('/register', (req, res) => {
  const { username, password, nickname, email } = req.body || {};
  if (!username || !password) return res.json({ code: 400, message: '用户名与密码不能为空', data: null });
  const exists = db.prepare('SELECT id FROM yang_user WHERE username = ?').get(username);
  if (exists) return res.json({ code: 400, message: '用户名已存在', data: null });
  db.prepare('INSERT INTO yang_user (username, password, nickname, email, avatar, created_at) VALUES (?,?,?,?,?,?)')
    .run(username, yangHashPassword(password), nickname || username, email || '', '', new Date().toISOString());
  res.json({ code: 0, message: '注册成功', data: null });
});

// 登录：POST /api/user/login （返回 token 与用户信息）
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.json({ code: 400, message: '用户名与密码不能为空', data: null });
  const user = db.prepare('SELECT * FROM yang_user WHERE username = ?').get(username);
  if (!user || !yangVerifyPassword(password, user.password)) {
    return res.json({ code: 400, message: '用户名或密码错误', data: null });
  }
  const token = yangSignToken(user.id);
  const { password: _p, ...safeUser } = user;
  res.json({ code: 0, message: '登录成功', data: { token, user: safeUser } });
});

// 获取当前登录用户信息：GET /api/user/info （需登录）
router.get('/info', yangAuthMiddleware, (req, res) => {
  const user = db.prepare('SELECT * FROM yang_user WHERE id = ?').get(req.yangUid);
  if (!user) return res.json({ code: 404, message: '用户不存在', data: null });
  const { password: _p, ...safeUser } = user;
  res.json({ code: 0, message: 'ok', data: safeUser });
});

// ---------- 后台用户管理 ----------
// 列表：GET /api/user/list?page=1&size=10&kw=
router.get('/list', yangAuthMiddleware, (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const size = parseInt(req.query.size) || 10;
  const kw = (req.query.kw || '').trim();
  const offset = (page - 1) * size;

  let where = '';
  const params = [];
  if (kw) {
    where = 'WHERE username LIKE ? OR nickname LIKE ? OR email LIKE ?';
    params.push(`%${kw}%`, `%${kw}%`, `%${kw}%`);
  }

  const total = db.prepare(`SELECT COUNT(*) AS c FROM yang_user ${where}`).get(...params).c;
  const list = db.prepare(`SELECT id, username, nickname, email, avatar, created_at FROM yang_user ${where} ORDER BY id ASC LIMIT ? OFFSET ?`)
    .all(...params, size, offset);
  res.json({ code: 0, message: 'ok', data: { total, list, page, size } });
});

// 新增：POST /api/user
router.post('/', yangAuthMiddleware, (req, res) => {
  const { username, password, nickname, email } = req.body || {};
  if (!username || !password) return res.json({ code: 400, message: '用户名与密码不能为空', data: null });
  const exists = db.prepare('SELECT id FROM yang_user WHERE username = ?').get(username);
  if (exists) return res.json({ code: 400, message: '用户名已存在', data: null });
  db.prepare('INSERT INTO yang_user (username, password, nickname, email, avatar, created_at) VALUES (?,?,?,?,?,?)')
    .run(username, yangHashPassword(password), nickname || username, email || '', '', new Date().toISOString());
  res.json({ code: 0, message: '新增成功', data: null });
});

// 修改：PUT /api/user/:id
router.put('/:id', yangAuthMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const { nickname, email, password } = req.body || {};
  let info;
  if (password) {
    info = db.prepare('UPDATE yang_user SET nickname=?, email=?, password=? WHERE id=?')
      .run(nickname || '', email || '', yangHashPassword(password), id);
  } else {
    info = db.prepare('UPDATE yang_user SET nickname=?, email=? WHERE id=?')
      .run(nickname || '', email || '', id);
  }
  res.json({ code: info.changes ? 0 : 404, message: info.changes ? '修改成功' : '用户不存在', data: null });
});

// 删除：DELETE /api/user/:id
router.delete('/:id', yangAuthMiddleware, (req, res) => {
  const id = parseInt(req.params.id);
  const info = db.prepare('DELETE FROM yang_user WHERE id = ?').run(id);
  res.json({ code: info.changes ? 0 : 404, message: info.changes ? '删除成功' : '用户不存在', data: null });
});

module.exports = router;
