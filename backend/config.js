/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后端全局配置
 */
const path = require('path');

// 加载本地 .env 文件（存放敏感密钥，不入库）
try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch (e) {
  // .env 不存在时忽略，API_KEY 为空则 AI 接口走本地模拟回复
}

module.exports = {
  // 服务端口
  PORT: 3109,

  // token 签名密钥（用于 HMAC 签名，勿泄露）
  TOKEN_SECRET: 'yangqixuan-24002120109-secret-key',
  // token 有效期（毫秒），7 天
  TOKEN_EXPIRES: 7 * 24 * 60 * 60 * 1000,

  // LLM 大模型配置（默认使用 DeepSeek 的 OpenAI 兼容接口）
  AI: {
    BASE_URL: 'https://api.deepseek.com',
    // API Key 从环境变量/.env 读取（留空时 AI 接口返回本地模拟回复）
    API_KEY: process.env.DEEPSEEK_API_KEY || '',
    MODEL: 'deepseek-chat',
  },
};
