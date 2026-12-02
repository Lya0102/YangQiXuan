/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：个人中心脚本——用户信息、收藏歌单、设置与退出
 */

// 未登录跳转登录页
if (!yangAuth.isLogin()) {
  location.href = 'login.html?redirect=profile.html';
}

yangRenderChrome();
yangInitGlobal();

async function yangLoadProfile() {
  const headBox = document.getElementById('yang_profile_head');
  const statBox = document.getElementById('yang_profile_stats');
  try {
    const user = await yangApiService.userInfo();
    const initial = (user.nickname || user.username || 'U').slice(0, 1).toUpperCase();

    headBox.innerHTML = `
      <div class="yang_profile_avatar">${yangEscape(initial)}</div>
      <div class="yang_profile_info">
        <div class="yang_profile_name">${yangEscape(user.nickname || user.username)}</div>
        <div class="yang_profile_sub">用户名：${yangEscape(user.username)} · 邮箱：${yangEscape(user.email || '未设置')}</div>
        <div class="yang_profile_sub">注册时间：${yangFormatDate(user.created_at)}</div>
      </div>`;

    const likes = yangGetLikes();
    statBox.innerHTML = `
      <div class="yang_stat_card">
        <div class="yang_stat_num">${likes.length}</div>
        <div class="yang_stat_label">收藏的歌单</div>
      </div>
      <div class="yang_stat_card">
        <div class="yang_stat_num">32</div>
        <div class="yang_stat_label">曲库歌曲</div>
      </div>
      <div class="yang_stat_card">
        <div class="yang_stat_num">12</div>
        <div class="yang_stat_label">歌单总数</div>
      </div>
      <div class="yang_stat_card">
        <div class="yang_stat_num">1</div>
        <div class="yang_stat_label">我的歌单</div>
      </div>`;

    yangRenderLikes();
  } catch (e) {
    yangToast('获取用户信息失败');
  }
}

function yangGetLikes() {
  try {
    return JSON.parse(localStorage.getItem('yang_like_playlists') || '[]');
  } catch (e) {
    return [];
  }
}

async function yangRenderLikes() {
  const box = document.getElementById('yang_like_grid');
  const likes = yangGetLikes();
  if (!likes.length) {
    box.innerHTML = '<div class="yang_empty">还没有收藏的歌单，快去发现音乐吧～</div>';
    return;
  }
  try {
    const data = await yangApiService.playlistList({ page: 1, size: 100 });
    const likedFull = data.list.filter((p) => likes.some((l) => l.id === p.id));
    box.innerHTML = likedFull
      .map(
        (p) => `
      <a class="yang_playlist_card" href="detail.html?id=${p.id}">
        ${yangCoverHtml(p.cover, 'playlists')}
        <span class="yang_play_count">${yangIcons.play} ${yangFormatCount(p.play_count)}</span>
        <div class="yang_card_name">${yangEscape(p.name)}</div>
      </a>`
      )
      .join('');
  } catch (e) {
    box.innerHTML = '';
  }
}

document.getElementById('yang_profile_logout').addEventListener('click', () => {
  yangAuth.clear();
  yangToast('已退出登录');
  setTimeout(() => (location.href = 'index.html'), 500);
});

yangLoadProfile();
