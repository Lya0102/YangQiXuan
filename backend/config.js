/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后端全局配置
 */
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
    // 在此填入你的 API Key（留空时 AI 接口自动返回本地模拟回复，仍可运行演示）
    API_KEY: '',
    MODEL: 'deepseek-chat',
  },
};
