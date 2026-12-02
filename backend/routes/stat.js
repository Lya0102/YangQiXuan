/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：统计接口（仪表盘图表真实数据）
 */
const express = require('express');
const { yangGetDb } = require('../db');
const { yangAuthMiddleware } = require('../auth');

const router = express.Router();
const db = yangGetDb();

// 统计总览：GET /api/stat/overview （需登录）
router.get('/overview', yangAuthMiddleware, (req, res) => {
  const songCount = db.prepare('SELECT COUNT(*) AS c FROM yang_song').get().c;
  const playlistCount = db.prepare('SELECT COUNT(*) AS c FROM yang_playlist').get().c;
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM yang_user').get().c;
  const commentCount = db.prepare('SELECT COUNT(*) AS c FROM yang_comment').get().c;

  // 各分类歌单数量（柱状图/饼图数据）
  const tagStat = db.prepare('SELECT tag AS name, COUNT(*) AS value FROM yang_playlist GROUP BY tag').all();

  // 近 7 天新增歌曲数量（折线图数据）
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = d.toISOString().slice(0, 10);
    days.push(key);
  }
  const trend = days.map((day) => {
    const c = db.prepare("SELECT COUNT(*) AS c FROM yang_song WHERE substr(created_at,1,10) = ?").get(day).c;
    return { date: day, count: c };
  });

  res.json({
    code: 0,
    message: 'ok',
    data: {
      songCount,
      playlistCount,
      userCount,
      commentCount,
      tagStat,
      trend,
    },
  });
});

module.exports = router;
