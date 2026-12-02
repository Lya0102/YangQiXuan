/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：AI 大模型调用接口（音乐助手问答），密钥仅存于服务端，不暴露给前端
 */
const express = require('express');
const config = require('../config');

const router = express.Router();

// POST /api/ai/chat  { message }
router.post('/chat', async (req, res) => {
  const message = (req.body?.message || '').trim();
  if (!message) return res.json({ code: 400, message: '请输入内容', data: null });

  // 未配置密钥时，返回本地模拟回复（保证演示可运行）
  if (!config.AI.API_KEY) {
    const mock = yangMockReply(message);
    return res.json({ code: 0, message: 'ok', data: { reply: mock, source: 'mock' } });
  }

  try {
    const resp = await fetch(`${config.AI.BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.AI.API_KEY}`,
      },
      body: JSON.stringify({
        model: config.AI.MODEL,
        messages: [
          { role: 'system', content: '你是网易云音乐里的智能音乐助手，请用中文简洁友好地推荐歌曲、解答音乐相关问题。' },
          { role: 'user', content: message },
        ],
        temperature: 0.7,
      }),
    });
    const json = await resp.json();
    const reply = json?.choices?.[0]?.message?.content || '抱歉，我没有理解你的问题。';
    return res.json({ code: 0, message: 'ok', data: { reply, source: 'llm' } });
  } catch (e) {
    return res.json({ code: 500, message: 'AI 服务调用失败', data: null });
  }
});

// 本地模拟回复（无密钥时的兜底）
function yangMockReply(message) {
  if (/推荐|好听|歌曲|歌单/i.test(message)) {
    return '为你推荐几首热门好歌：Taylor Swift《Love Story》、Taylor Swift《Shake It Off》、Taylor Swift《Cruel Summer》、Taylor Swift《Anti-Hero》，要不要试试「霉霉精选珍藏」歌单？';
  }
  if (/伤感|难过|emo|心情不好/i.test(message)) {
    return '心情不好的时候，可以听听 Taylor Swift《All Too Well》或《Champagne Problems》，让音乐治愈你～';
  }
  if (/学习|专注|自习|bgn|bgm/i.test(message)) {
    return '推荐「Folklore 民谣梦境」歌单，静谧的民谣旋律，非常适合专注学习。';
  }
  return '你好，我是 AI 音乐助手（当前为模拟回复，配置 API Key 后即可调用真实大模型）。你可以问我「推荐几首歌」「有什么好听的歌单」等。';
}

module.exports = router;
