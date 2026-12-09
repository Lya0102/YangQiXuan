/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：公共脚本——请求封装、登录态、页面骨架（页头/侧边栏/播放条）、播放器、AI 助手、返回顶部
 */

// ============ 工具函数 ============
// HTML 转义，防止 XSS
function yangEscape(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// 秒 -> mm:ss
function yangFormatTime(sec) {
  sec = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

// 播放量格式化：12345 -> 1.2万
function yangFormatCount(n) {
  n = Number(n) || 0;
  if (n >= 100000000) return (n / 100000000).toFixed(1) + '亿';
  if (n >= 10000) return (n / 10000).toFixed(1) + '万';
  return String(n);
}

// 时间格式化
function yangFormatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// 生成封面占位符（图片未提供时显示 ♪ 占位）
function yangCoverHtml(cover, folder) {
  const src = cover ? `images/${folder}/${cover}` : '';
  const img = src ? `<img src="${yangEscape(src)}" alt="" loading="lazy" onerror="this.remove()">` : '';
  return `<div class="yang_cover"><span class="yang_cover_note">♪</span>${img}</div>`;
}

// 渲染歌曲列表（首页/搜索页等复用），点击行播放
function yangRenderSongList(box, songs) {
  box.innerHTML = songs
    .map(
      (s, i) => `
      <div class="yang_song_item" data-id="${s.id}" data-index="${i}">
        <span class="yang_song_index">${String(i + 1).padStart(2, '0')}</span>
        ${yangCoverHtml(s.cover, 'covers')}
        <span class="yang_song_name">${yangEscape(s.name)}</span>
        <span class="yang_song_artist">${yangEscape(s.artist)}</span>
        <span class="yang_song_album">${yangEscape(s.album || '')}</span>
        <span class="yang_song_duration">${yangFormatTime(s.duration)}</span>
      </div>`
    )
    .join('');

  box.querySelectorAll('.yang_song_item').forEach((item) => {
    item.addEventListener('click', () => {
      const id = Number(item.dataset.id);
      const song = songs.find((s) => s.id === id);
      if (song) yangPlaySong(song, songs);
    });
  });
}

// ============ 登录态 ============
const yangAuth = {
  getToken() {
    return localStorage.getItem('yang_token') || sessionStorage.getItem('yang_token') || '';
  },
  setToken(token, remember = true) {
    if (remember) localStorage.setItem('yang_token', token);
    else sessionStorage.setItem('yang_token', token);
  },
  clear() {
    localStorage.removeItem('yang_token');
    sessionStorage.removeItem('yang_token');
    localStorage.removeItem('yang_user');
    sessionStorage.removeItem('yang_user');
  },
  getUser() {
    try {
      return JSON.parse(localStorage.getItem('yang_user') || sessionStorage.getItem('yang_user') || 'null');
    } catch (e) {
      return null;
    }
  },
  setUser(user, remember = true) {
    const val = JSON.stringify(user);
    if (remember) localStorage.setItem('yang_user', val);
    else sessionStorage.setItem('yang_user', val);
  },
  isLogin() {
    return !!this.getToken();
  },
};

// ============ 请求封装（统一响应格式 + 401 拦截） ============
async function yangApi(path, options = {}) {
  const opts = { method: 'GET', ...options };
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const token = yangAuth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  if (opts.body && typeof opts.body !== 'string') opts.body = JSON.stringify(opts.body);

  const resp = await fetch(path, { ...opts, headers });
  let json;
  try {
    json = await resp.json();
  } catch (e) {
    throw new Error('网络异常');
  }
  if (json.code === 401) {
    yangAuth.clear();
    yangToast('请先登录');
    setTimeout(() => {
      if (location.pathname.indexOf('admin') === -1) location.href = 'login.html';
      else location.href = 'admin/index.html';
    }, 600);
    throw new Error(json.message || '未登录');
  }
  if (json.code !== 0) {
    throw new Error(json.message || '请求失败');
  }
  return json.data;
}

// ============ 提示 ============
function yangToast(msg) {
  let el = document.querySelector('.yang_toast');
  if (!el) {
    el = document.createElement('div');
    el.className = 'yang_toast';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add('yang_show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('yang_show'), 2000);
}

// ============ 图标 ============
const yangIcons = {
  logo: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55A4 4 0 1 0 14 17V7h4V3h-6z"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  prev: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zM9.5 12l8.5 6V6z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zM6 6l8.5 6L6 18z"/></svg>',
  volume: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 5L6 9H2v6h4l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  heart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-7.5-4.8-10-9.5C.5 8 2.5 4.5 6 4.5c2.2 0 3.6 1.2 6 3.5 2.4-2.3 3.8-3.5 6-3.5 3.5 0 5.5 3.5 4 7-2.5 4.7-10 9.5-10 9.5z"/></svg>',
  user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6 8-6s8 2 8 6"/></svg>',
  discover: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z"/><path d="M3 12h18"/></svg>',
  music: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M9 3v10.55A4 4 0 1 0 11 17V5h8v8.55A4 4 0 1 0 21 17V3H9z"/></svg>',
  list: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 3v18h18"/><rect x="7" y="10" width="3" height="8"/><rect x="12" y="6" width="3" height="12"/><rect x="17" y="13" width="3" height="5"/></svg>',
  comment: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5z"/></svg>',
  ai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/></svg>',
  playBtn: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>',
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>',
  info: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 12v4"/></svg>',
};

// ============ 页面骨架注入 ============
function yangRenderChrome() {
  const topbar = document.getElementById('yang_topbar');
  const sidebar = document.getElementById('yang_sidebar');
  const playerbar = document.getElementById('yang_playerbar');
  const page = document.body.dataset.page || 'index';

  // ---- 顶栏 ----
  if (topbar) {
    const user = yangAuth.getUser();
    const userHtml = user
      ? `<div class="yang_top_user yang_user_dropdown">
           <span class="yang_avatar">${yangEscape((user.nickname || user.username || 'U').slice(0, 1).toUpperCase())}</span>
           <span class="yang_user_name">${yangEscape(user.nickname || user.username)}</span>
           <div class="yang_user_menu" id="yang_user_menu">
             <a href="profile.html">个人中心</a>
             <a href="admin/index.html">后台管理</a>
             <button type="button" id="yang_logout_btn">退出登录</button>
           </div>
         </div>`
      : `<div class="yang_top_user"><a class="yang_login_link" href="login.html">登录</a></div>`;

    topbar.innerHTML = `
      <a class="yang_logo" href="index.html">
        <span class="yang_logo_icon">${yangIcons.logo}</span>
        <span>网易云音乐</span>
      </a>
      <nav class="yang_topnav">
        <a href="index.html" class="${page === 'index' ? 'yang_active' : ''}">推荐</a>
        <a href="index.html#rank" class="">排行榜</a>
        <a href="list.html" class="${page === 'list' ? 'yang_active' : ''}">歌单</a>
        <a href="channel.html?type=radio" class="${page === 'radio' ? 'yang_active' : ''}">主播电台</a>
        <a href="channel.html?type=artist" class="${page === 'artist' ? 'yang_active' : ''}">歌手</a>
        <a href="channel.html?type=album" class="${page === 'album' ? 'yang_active' : ''}">新碟上架</a>
      </nav>
      <div class="yang_top_search">
        ${yangIcons.search}
        <input type="text" id="yang_top_search_input" placeholder="搜索音乐、歌手、歌单">
      </div>
      ${userHtml}
    `;
  }

  // ---- 侧边栏 ----
  if (sidebar) {
    sidebar.innerHTML = `
      <div class="yang_side_group">
        <div class="yang_side_title">在线音乐</div>
        <a class="yang_side_item ${['index', 'list', 'detail', 'search'].includes(page) ? 'yang_active' : ''}" href="index.html">
          ${yangIcons.discover}<span class="yang_side_name">发现音乐</span>
        </a>
        <a class="yang_side_item ${page === 'radio' ? 'yang_active' : ''}" href="channel.html?type=radio">${yangIcons.music}<span class="yang_side_name">私人FM</span></a>
        <a class="yang_side_item ${page === 'artist' ? 'yang_active' : ''}" href="channel.html?type=artist">${yangIcons.list}<span class="yang_side_name">视频</span></a>
      </div>
      <div class="yang_side_group">
        <div class="yang_side_title">我的音乐</div>
        <a class="yang_side_item ${page === 'profile' ? 'yang_active' : ''}" href="profile.html">
          ${yangIcons.user}<span class="yang_side_name">我喜欢的音乐</span>
        </a>
        <a class="yang_side_item" href="profile.html">${yangIcons.heart}<span class="yang_side_name">我的收藏</span></a>
      </div>
      <div class="yang_side_group">
        <div class="yang_side_title">收藏的歌单</div>
        <div id="yang_side_playlists"></div>
      </div>
      <div class="yang_side_group">
        <a class="yang_side_item ${page === 'about' ? 'yang_active' : ''}" href="about.html">
          ${yangIcons.info}<span class="yang_side_name">关于</span>
        </a>
      </div>
    `;
    yangLoadSidePlaylists();
  }

  // ---- 播放条 ----
  if (playerbar) {
    playerbar.innerHTML = `
      <div class="yang_player_song" id="yang_player_song" title="点击查看歌曲详情">
        <div class="yang_cover"><span class="yang_cover_note">♪</span></div>
        <div class="yang_player_song_info">
          <div class="yang_player_song_name" id="yang_player_name">暂无播放</div>
          <div class="yang_player_song_artist" id="yang_player_artist">选择一首歌开始播放</div>
        </div>
      </div>
      <div class="yang_player_center">
        <div class="yang_player_controls">
          <button class="yang_player_ctrl" id="yang_btn_prev" title="上一首">${yangIcons.prev}</button>
          <button class="yang_player_ctrl yang_play_btn" id="yang_btn_play" title="播放/暂停">${yangIcons.play}</button>
          <button class="yang_player_ctrl" id="yang_btn_next" title="下一首">${yangIcons.next}</button>
        </div>
        <div class="yang_player_progress">
          <span class="yang_player_time" id="yang_time_cur">00:00</span>
          <div class="yang_progress_bar" id="yang_progress_bar">
            <div class="yang_progress_fill" id="yang_progress_fill"></div>
          </div>
          <span class="yang_player_time" id="yang_time_total">00:00</span>
        </div>
      </div>
      <div class="yang_player_right">
        <button class="yang_player_ctrl" title="收藏">${yangIcons.heart}</button>
        <button class="yang_player_ctrl" title="音量">${yangIcons.volume}</button>
      </div>
    `;
  }

  yangInjectGlobalWidgets();
}

// 加载侧边栏收藏歌单
async function yangLoadSidePlaylists() {
  const box = document.getElementById('yang_side_playlists');
  if (!box) return;
  try {
    const data = await yangApiService.playlistList({ page: 1, size: 6 });
    box.innerHTML = data.list
      .map(
        (p) => `<a class="yang_side_item" href="detail.html?id=${p.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;color:#999"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          <span class="yang_side_name">${yangEscape(p.name)}</span>
        </a>`
      )
      .join('');
  } catch (e) {
    box.innerHTML = '';
  }
}

// 注入全局悬浮组件（返回顶部、AI 助手、toast）
function yangInjectGlobalWidgets() {
  if (!document.querySelector('.yang_back_top')) {
    const backTop = document.createElement('div');
    backTop.className = 'yang_back_top';
    backTop.id = 'yang_back_top';
    backTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:18px;height:18px"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
    document.body.appendChild(backTop);
  }
  if (!document.querySelector('.yang_ai_fab')) {
    const fab = document.createElement('button');
    fab.className = 'yang_ai_fab';
    fab.id = 'yang_ai_fab';
    fab.innerHTML = yangIcons.ai;
    document.body.appendChild(fab);

    const panel = document.createElement('div');
    panel.className = 'yang_ai_panel';
    panel.id = 'yang_ai_panel';
    panel.innerHTML = `
      <div class="yang_ai_head">
        <span>AI 音乐助手</span>
        <button class="yang_ai_close" id="yang_ai_close">&times;</button>
      </div>
      <div class="yang_ai_messages" id="yang_ai_messages"></div>
      <div class="yang_ai_input">
        <input type="text" id="yang_ai_input" placeholder="问我推荐歌曲吧…">
        <button id="yang_ai_send">发送</button>
      </div>
    `;
    document.body.appendChild(panel);
  }

  // 注入歌曲详情浮层（点击播放条歌曲信息打开，右上角 X 关闭）
  if (!document.querySelector('.yang_song_detail_mask')) {
    const mask = document.createElement('div');
    mask.className = 'yang_song_detail_mask';
    mask.id = 'yang_song_detail_mask';
    mask.innerHTML = `
      <div class="yang_song_detail_panel">
        <button class="yang_song_detail_close" id="yang_song_detail_close" title="关闭">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div class="yang_song_detail_cover" id="yang_sd_cover"><span class="yang_cover_note">♪</span></div>
        <div class="yang_song_detail_info">
          <div class="yang_song_detail_name" id="yang_sd_name"></div>
          <div class="yang_song_detail_artist" id="yang_sd_artist"></div>
          <div class="yang_song_detail_album" id="yang_sd_album"></div>
          <div class="yang_song_detail_stats"><span id="yang_sd_time"></span><span class="yang_dot">·</span><span id="yang_sd_count"></span></div>
        </div>
      </div>`;
    document.body.appendChild(mask);
  }
}

// ============ 全局事件绑定 ============
function yangInitGlobal() {
  // 顶栏搜索
  const searchInput = document.getElementById('yang_top_search_input');
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const kw = searchInput.value.trim();
        if (kw) location.href = `search.html?kw=${encodeURIComponent(kw)}`;
      }
    });
  }

  // 用户下拉
  const dropdown = document.querySelector('.yang_user_dropdown');
  if (dropdown) {
    dropdown.addEventListener('click', (e) => {
      e.stopPropagation();
      document.getElementById('yang_user_menu').classList.toggle('yang_show');
    });
    document.addEventListener('click', () => {
      const menu = document.getElementById('yang_user_menu');
      if (menu) menu.classList.remove('yang_show');
    });
  }

  // 退出登录
  const logoutBtn = document.getElementById('yang_logout_btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      yangAuth.clear();
      yangToast('已退出登录');
      setTimeout(() => location.href = 'index.html', 500);
    });
  }

  yangInitPlayer();
  yangInitSongDetail();
  yangInitAI();
  yangInitBackTop();
}

// ============ 播放器 ============
const yangPlayer = {
  song: null,
  queue: [],
  index: -1,
  playing: false,
  progress: 0,
  timer: null,
};

function yangPlaySong(song, queue) {
  if (queue && queue.length) {
    yangPlayer.queue = queue;
    yangPlayer.index = queue.findIndex((s) => s.id === song.id);
  }
  yangPlayer.song = song;
  yangPlayer.playing = true;
  yangPlayer.progress = 0;
  yangUpdatePlayerUI();
  yangStartTimer();
}

function yangInitPlayer() {
  const playBtn = document.getElementById('yang_btn_play');
  const prevBtn = document.getElementById('yang_btn_prev');
  const nextBtn = document.getElementById('yang_btn_next');
  const bar = document.getElementById('yang_progress_bar');

  if (playBtn) playBtn.addEventListener('click', yangTogglePlay);
  if (prevBtn) prevBtn.addEventListener('click', yangPrevSong);
  if (nextBtn) nextBtn.addEventListener('click', yangNextSong);

  if (bar) {
    bar.addEventListener('click', (e) => {
      if (!yangPlayer.song) return;
      const rect = bar.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      yangPlayer.progress = Math.max(0, Math.min(1, ratio));
      yangUpdatePlayerUI();
    });
  }
}

// ============ 歌曲详情浮层 ============
function yangInitSongDetail() {
  const songBox = document.getElementById('yang_player_song');
  if (songBox) songBox.addEventListener('click', yangOpenSongDetail);
  const closeBtn = document.getElementById('yang_song_detail_close');
  if (closeBtn) closeBtn.addEventListener('click', yangCloseSongDetail);
  const mask = document.getElementById('yang_song_detail_mask');
  if (mask) mask.addEventListener('click', (e) => { if (e.target === mask) yangCloseSongDetail(); });
}

function yangOpenSongDetail() {
  const mask = document.getElementById('yang_song_detail_mask');
  if (!mask) return;
  if (!yangPlayer.song) {
    yangToast('请先选择一首歌曲');
    return;
  }
  yangRenderSongDetail();
  mask.classList.add('yang_show');
}

function yangCloseSongDetail() {
  const mask = document.getElementById('yang_song_detail_mask');
  if (mask) mask.classList.remove('yang_show');
}

function yangRenderSongDetail() {
  const coverBox = document.getElementById('yang_sd_cover');
  if (!coverBox) return;
  const song = yangPlayer.song;
  if (!song) return;
  coverBox.innerHTML = song.cover
    ? `<img src="images/covers/${yangEscape(song.cover)}" alt="" onerror="this.remove()">`
    : '<span class="yang_cover_note">♪</span>';
  document.getElementById('yang_sd_name').textContent = song.name;
  document.getElementById('yang_sd_artist').textContent = song.artist;
  document.getElementById('yang_sd_album').textContent = song.album || '暂无专辑';
  document.getElementById('yang_sd_time').textContent = '时长 ' + yangFormatTime(song.duration);
  document.getElementById('yang_sd_count').textContent = '播放 ' + yangFormatCount(song.play_count);
}

function yangTogglePlay() {
  if (!yangPlayer.song) {
    yangToast('请先选择一首歌曲');
    return;
  }
  yangPlayer.playing = !yangPlayer.playing;
  if (yangPlayer.playing) yangStartTimer();
  else yangStopTimer();
  yangUpdatePlayerUI();
}

function yangPrevSong() {
  if (!yangPlayer.queue.length) return;
  yangPlayer.index = (yangPlayer.index - 1 + yangPlayer.queue.length) % yangPlayer.queue.length;
  yangPlayer.song = yangPlayer.queue[yangPlayer.index];
  yangPlayer.progress = 0;
  yangUpdatePlayerUI();
}

function yangNextSong() {
  if (!yangPlayer.queue.length) return;
  yangPlayer.index = (yangPlayer.index + 1) % yangPlayer.queue.length;
  yangPlayer.song = yangPlayer.queue[yangPlayer.index];
  yangPlayer.progress = 0;
  yangUpdatePlayerUI();
}

function yangStartTimer() {
  yangStopTimer();
  yangPlayer.timer = setInterval(() => {
    if (!yangPlayer.song) return yangStopTimer();
    const total = yangPlayer.song.duration || 200;
    yangPlayer.progress += 1 / total;
    if (yangPlayer.progress >= 1) {
      yangPlayer.progress = 0;
      yangNextSong();
    }
    yangUpdatePlayerUI();
  }, 1000);
}

function yangStopTimer() {
  if (yangPlayer.timer) {
    clearInterval(yangPlayer.timer);
    yangPlayer.timer = null;
  }
}

function yangUpdatePlayerUI() {
  const nameEl = document.getElementById('yang_player_name');
  const artistEl = document.getElementById('yang_player_artist');
  const playBtn = document.getElementById('yang_btn_play');
  const fill = document.getElementById('yang_progress_fill');
  const timeCur = document.getElementById('yang_time_cur');
  const timeTotal = document.getElementById('yang_time_total');
  const coverBox = document.querySelector('.yang_player_song .yang_cover');

  if (!nameEl) return;

  if (yangPlayer.song) {
    nameEl.textContent = yangPlayer.song.name;
    artistEl.textContent = yangPlayer.song.artist;
    if (coverBox) coverBox.innerHTML = yangCoverHtml(yangPlayer.song.cover, 'covers');
  }
  if (playBtn) playBtn.innerHTML = yangPlayer.playing ? yangIcons.pause : yangIcons.play;

  const total = (yangPlayer.song && yangPlayer.song.duration) || 0;
  const cur = total * yangPlayer.progress;
  if (fill) fill.style.width = `${yangPlayer.progress * 100}%`;
  if (timeCur) timeCur.textContent = yangFormatTime(cur);
  if (timeTotal) timeTotal.textContent = yangFormatTime(total);

  yangRenderSongDetail();
}

// ============ AI 助手 ============
function yangInitAI() {
  const fab = document.getElementById('yang_ai_fab');
  const panel = document.getElementById('yang_ai_panel');
  if (!fab || !panel) return;

  const close = document.getElementById('yang_ai_close');
  const input = document.getElementById('yang_ai_input');
  const send = document.getElementById('yang_ai_send');
  const messages = document.getElementById('yang_ai_messages');

  fab.addEventListener('click', () => panel.classList.toggle('yang_show'));
  close.addEventListener('click', () => panel.classList.remove('yang_show'));

  function yangAppendMsg(text, who) {
    const div = document.createElement('div');
    div.className = `yang_ai_msg ${who === 'user' ? 'yang_ai_user' : 'yang_ai_bot'}`;
    div.textContent = text;
    messages.appendChild(div);
    messages.scrollTop = messages.scrollHeight;
  }

  async function yangSend() {
    const text = input.value.trim();
    if (!text) return;
    yangAppendMsg(text, 'user');
    input.value = '';
    yangAppendMsg('思考中…', 'bot');
    try {
      const data = await yangApiService.aiChat(text);
      const last = messages.lastElementChild;
      last.textContent = data.reply;
      messages.scrollTop = messages.scrollHeight;
    } catch (e) {
      const last = messages.lastElementChild;
      last.textContent = '抱歉，AI 服务暂时不可用。';
    }
  }

  send.addEventListener('click', yangSend);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') yangSend();
  });

  // 初始欢迎语
  yangAppendMsg('你好，我是 AI 音乐助手，可以帮你推荐歌曲和歌单，有什么想听的？', 'bot');
}

// ============ 返回顶部 ============
function yangInitBackTop() {
  const btn = document.getElementById('yang_back_top');
  const main = document.querySelector('.yang_main');
  if (!btn) return;
  const scrollEl = main || window;
  (main || window).addEventListener('scroll', () => {
    const top = main ? main.scrollTop : window.scrollY;
    if (top > 200) btn.classList.add('yang_show');
    else btn.classList.remove('yang_show');
  });
  btn.addEventListener('click', () => {
    if (main) main.scrollTo({ top: 0, behavior: 'smooth' });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}
