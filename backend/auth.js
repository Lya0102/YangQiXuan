/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：密码加密（scrypt）与 token 签发/校验、鉴权中间件
 */
const crypto = require('crypto');
const config = require('./config');

// ---------- 密码加密存储（scrypt + 随机盐） ----------
function yangHashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function yangVerifyPassword(password, stored) {
  const [salt, hash] = stored.split(':');
  const calc = crypto.scryptSync(password, salt, 64).toString('hex');
  // 使用常量时间比较，避免时序攻击
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(calc, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------- token 签发与校验（HMAC 签名，无状态） ----------
function yangSignToken(userId) {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + config.TOKEN_EXPIRES })
  ).toString('base64url');
  const sign = crypto
    .createHmac('sha256', config.TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sign}`;
}

function yangVerifyToken(token) {
  if (!token) return null;
  const parts = String(token).split('.');
  if (parts.length !== 2) return null;
  const [payload, sign] = parts;
  const expect = crypto
    .createHmac('sha256', config.TOKEN_SECRET)
    .update(payload)
    .digest('base64url');
  if (expect !== sign) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString());
    if (Date.now() > data.exp) return null;
    return data.uid;
  } catch (e) {
    return null;
  }
}

// ---------- 鉴权中间件：未登录统一返回 401 ----------
function yangAuthMiddleware(req, res, next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
  const uid = yangVerifyToken(token);
  if (!uid) {
    return res.json({ code: 401, message: '未登录或登录已过期', data: null });
  }
  req.yangUid = uid;
  next();
}

module.exports = {
  yangHashPassword,
  yangVerifyPassword,
  yangSignToken,
  yangVerifyToken,
  yangAuthMiddleware,
};
