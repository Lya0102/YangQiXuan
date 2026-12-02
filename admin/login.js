/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后台登录脚本
 */
document.getElementById('yang_admin_login_form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('yang_admin_username').value.trim();
  const password = document.getElementById('yang_admin_password').value;

  if (!username || !password) {
    yangToast('请输入用户名和密码');
    return;
  }
  try {
    const data = await yangApiService.login({ username, password });
    yangAuth.setToken(data.token, true);
    yangAuth.setUser(data.user, true);
    yangToast('登录成功');
    setTimeout(() => (location.href = 'dashboard.html'), 500);
  } catch (err) {
    yangToast(err.message);
  }
});
