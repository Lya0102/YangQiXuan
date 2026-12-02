/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：首页脚本——轮播图、推荐歌单、最新音乐、排行榜
 */

yangRenderChrome();
yangInitGlobal();

// ============ 轮播图（四页不同切换特效） ============
function yangInitBanner() {
  const track = document.getElementById('yang_banner_track');
  const dots = document.getElementById('yang_banner_dots');
  const itemEls = track ? track.children : [];
  const items = itemEls.length;
  let index = 0;
  let timer = null;

  // 初始激活第一张
  if (itemEls[0]) itemEls[0].classList.add('yang_active');

  // 生成指示点
  for (let i = 0; i < items; i++) {
    const dot = document.createElement('span');
    dot.className = 'yang_banner_dot' + (i === 0 ? ' yang_active' : '');
    dot.dataset.index = i;
    dot.addEventListener('click', () => yangGoTo(i));
    dots.appendChild(dot);
  }

  function yangGoTo(i) {
    index = i;
    Array.from(itemEls).forEach((item, j) => item.classList.toggle('yang_active', j === index));
    Array.from(dots.children).forEach((d, j) => d.classList.toggle('yang_active', j === index));
  }

  function yangNext() {
    yangGoTo((index + 1) % items);
  }

  function yangPrev() {
    yangGoTo((index - 1 + items) % items);
  }

  function yangAuto() {
    yangStop();
    timer = setInterval(yangNext, 3000);
  }

  function yangStop() {
    if (timer) clearInterval(timer);
  }

  document.getElementById('yang_banner_next').addEventListener('click', () => { yangNext(); yangAuto(); });
  document.getElementById('yang_banner_prev').addEventListener('click', () => { yangPrev(); yangAuto(); });
  const banner = document.getElementById('yang_banner');
  banner.addEventListener('mouseenter', yangStop);
  banner.addEventListener('mouseleave', yangAuto);

  yangAuto();
}

// ============ 推荐歌单 ============
async function yangLoadRecommend() {
  const box = document.getElementById('yang_recommend_grid');
  box.innerHTML = '<div class="yang_loading"><span class="yang_spinner"></span></div>';
  try {
    const data = await yangApiService.playlistList({ page: 1, size: 10 });
    box.innerHTML = data.list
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
    box.innerHTML = '<div class="yang_empty">加载失败</div>';
  }
}

// ============ 最新音乐 ============
async function yangLoadLatestSongs() {
  const box = document.getElementById('yang_latest_songs');
  box.innerHTML = '<div class="yang_loading"><span class="yang_spinner"></span></div>';
  try {
    const data = await yangApiService.songList({ page: 1, size: 10 });
    yangRenderSongList(box, data.list);
    // 将当前列表作为播放队列
    yangPlayer.queue = data.list;
  } catch (e) {
    box.innerHTML = '<div class="yang_empty">加载失败</div>';
  }
}

// ============ 排行榜 ============
async function yangLoadRank() {
  const box = document.getElementById('yang_rank_grid');
  try {
    const data = await yangApiService.songList({ page: 1, size: 30 });
    const all = data.list;
    const titles = ['飙升榜', '热歌榜', '新歌榜'];
    const descs = ['热度飙升最快', '播放量最高', '近期新增热门'];
    box.innerHTML = titles
      .map((t, idx) => {
        const group = all.slice(idx * 10, idx * 10 + 10);
        const first = group[0];
        return `
        <div class="yang_rank_card">
          <div class="yang_rank_card_head">
            ${yangCoverHtml(first ? first.cover : '', 'covers')}
            <div class="yang_rank_info">
              <div class="yang_rank_title">${t}</div>
              <div class="yang_rank_desc">${descs[idx]}</div>
            </div>
          </div>
          <div class="yang_rank_songs">
            ${group
              .map(
                (s, i) => `
              <div class="yang_rank_song" data-id="${s.id}">
                <span class="yang_rank_idx">${i + 1}</span>
                <span class="yang_rank_name">${yangEscape(s.name)}</span>
                <span style="color:#999;font-size:12px">${yangEscape(s.artist)}</span>
              </div>`
              )
              .join('')}
          </div>
        </div>`;
      })
      .join('');

    box.querySelectorAll('.yang_rank_song').forEach((item) => {
      item.addEventListener('click', () => {
        const id = Number(item.dataset.id);
        const song = all.find((s) => s.id === id);
        if (song) yangPlaySong(song, all);
      });
    });
  } catch (e) {
    box.innerHTML = '<div class="yang_empty">加载失败</div>';
  }
}

// ============ 初始化 ============
yangInitBanner();
yangLoadRecommend();
yangLoadLatestSongs();
yangLoadRank();
