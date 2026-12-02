/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：登录页脚本——图形验证码（canvas）、表单校验、登录与状态保持
 */

// 生成图形验证码（canvas 绘制，含噪点干扰线与随机旋转）
function yangRenderCaptcha(canvasId) {
  const canvas = document.getElementById(canvasId);
  const ctx = canvas.getContext('2d');
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) code += chars[Math.floor(Math.random() * chars.length)];
  const rand = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#f5f5f5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 干扰线
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = `rgba(${rand(0, 200)},${rand(0, 200)},${rand(0, 200)},0.6)`;
    ctx.beginPath();
    ctx.moveTo(rand(0, 100), rand(0, 40));
    ctx.lineTo(rand(0, 100), rand(0, 40));
    ctx.stroke();
  }
  // 干扰点
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(${rand(0, 200)},${rand(0, 200)},${rand(0, 200)},0.5)`;
    ctx.fillRect(rand(0, 100), rand(0, 40), 1, 1);
  }
  // 字符
  ctx.font = 'bold 24px Arial';
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = `rgb(${rand(0, 180)},${rand(0, 180)},${rand(0, 180)})`;
    ctx.save();
    ctx.translate(13 + i * 22, 28);
    ctx.rotate((Math.random() - 0.5) * 0.6);
    ctx.fillText(code[i], 0, 0);
    ctx.restore();
  }
  canvas.dataset.code = code;
  return code;
}

// 表单单项校验与错误提示
function yangSetError(itemId, hasError) {
  document.getElementById(itemId).classList.toggle('yang_has_error', hasError);
}

// 初始化验证码（点击刷新）
const yangCanvas = document.getElementById('yang_login_canvas');
yangRenderCaptcha('yang_login_canvas');
yangCanvas.addEventListener('click', () => yangRenderCaptcha('yang_login_canvas'));

// 表单提交
document.getElementById('yang_login_form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('yang_login_username').value.trim();
  const password = document.getElementById('yang_login_password').value;
  const captcha = document.getElementById('yang_login_captcha').value.trim();
  const remember = document.getElementById('yang_remember').checked;

  let ok = true;
  yangSetError('yang_username_item', !username);
  yangSetError('yang_password_item', password.length < 6);
  const captchaOk = captcha.toUpperCase() === (yangCanvas.dataset.code || '').toUpperCase();
  yangSetError('yang_captcha_item', !captchaOk);
  if (!username || password.length < 6 || !captchaOk) ok = false;

  if (!ok) {
    if (!captchaOk) yangRenderCaptcha('yang_login_canvas');
    return;
  }

  try {
    const data = await yangApiService.login({ username, password });
    yangAuth.setToken(data.token, remember);
    yangAuth.setUser(data.user, remember);
    yangToast('登录成功');
    setTimeout(() => {
      const from = new URLSearchParams(location.search).get('redirect');
      location.href = from || 'index.html';
    }, 500);
  } catch (err) {
    yangToast(err.message);
    yangRenderCaptcha('yang_login_canvas');
  }
});
