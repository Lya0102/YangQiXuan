/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后端入口，Express 服务，同时托管前端静态资源与 RESTful 接口
 */
const express = require('express');
const path = require('path');
const config = require('./config');

const app = express();
app.use(express.json());

// 前端静态资源（项目根目录）
const yangRoot = path.join(__dirname, '..');
app.use(express.static(yangRoot));

// 挂载接口
app.use('/api/song', require('./routes/song'));
app.use('/api/playlist', require('./routes/playlist'));
app.use('/api/user', require('./routes/user'));
app.use('/api/comment', require('./routes/comment'));
app.use('/api/stat', require('./routes/stat'));
app.use('/api/ai', require('./routes/ai'));

// 404 兜底（统一响应格式）
app.use('/api', (req, res) => {
  res.json({ code: 404, message: '接口不存在', data: null });
});

app.listen(config.PORT, () => {
  console.log(`网易云音乐还原网站已启动：http://localhost:${config.PORT}`);
});
