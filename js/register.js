/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：注册页脚本——正则校验、图形验证码、注册接口
 */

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
  for (let i = 0; i < 5; i++) {
    ctx.strokeStyle = `rgba(${rand(0, 200)},${rand(0, 200)},${rand(0, 200)},0.6)`;
    ctx.beginPath();
    ctx.moveTo(rand(0, 100), rand(0, 40));
    ctx.lineTo(rand(0, 100), rand(0, 40));
    ctx.stroke();
  }
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(${rand(0, 200)},${rand(0, 200)},${rand(0, 200)},0.5)`;
    ctx.fillRect(rand(0, 100), rand(0, 40), 1, 1);
  }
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
}

function yangSetError(itemId, hasError) {
  document.getElementById(itemId).classList.toggle('yang_has_error', hasError);
}

const yangRegCanvas = document.getElementById('yang_reg_canvas');
yangRenderCaptcha('yang_reg_canvas');
yangRegCanvas.addEventListener('click', () => yangRenderCaptcha('yang_reg_canvas'));

document.getElementById('yang_register_form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('yang_reg_username').value.trim();
  const nickname = document.getElementById('yang_reg_nickname').value.trim();
  const email = document.getElementById('yang_reg_email').value.trim();
  const password = document.getElementById('yang_reg_password').value;
  const confirm = document.getElementById('yang_reg_confirm').value;
  const captcha = document.getElementById('yang_reg_captcha').value.trim();

  // 正则校验
  const usernameOk = /^[a-zA-Z0-9_]{3,16}$/.test(username);
  const emailOk = /^[\w.-]+@[\w-]+(\.[\w-]+)+$/.test(email);
  const passwordOk = /^(?=.*[a-zA-Z])(?=.*\d).{6,}$/.test(password);
  const confirmOk = password === confirm && password.length > 0;
  const captchaOk = captcha.toUpperCase() === (yangRegCanvas.dataset.code || '').toUpperCase();

  yangSetError('yang_reg_username_item', !usernameOk);
  yangSetError('yang_reg_email_item', !emailOk);
  yangSetError('yang_reg_password_item', !passwordOk);
  yangSetError('yang_reg_confirm_item', !confirmOk);
  yangSetError('yang_reg_captcha_item', !captchaOk);

  if (!usernameOk || !emailOk || !passwordOk || !confirmOk || !captchaOk) {
    if (!captchaOk) yangRenderCaptcha('yang_reg_canvas');
    return;
  }

  try {
    await yangApiService.register({ username, nickname, email, password });
    yangToast('注册成功，请登录');
    setTimeout(() => (location.href = 'login.html'), 800);
  } catch (err) {
    yangToast(err.message);
    yangRenderCaptcha('yang_reg_canvas');
  }
});
