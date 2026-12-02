/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：搜索结果页脚本——关键词搜索、结果过滤（歌曲/歌单）、搜索历史（localStorage）
 */

yangRenderChrome();
yangInitGlobal();

const yangSearchState = {
  kw: '',
  type: 'song',
  page: 1,
  size: 10,
  total: 0,
};

// 搜索历史（localStorage）
const yangHistoryKey = 'yang_search_history';

function yangGetHistory() {
  try {
    return JSON.parse(localStorage.getItem(yangHistoryKey) || '[]');
  } catch (e) {
    return [];
  }
}

function yangSaveHistory(kw) {
  let list = yangGetHistory().filter((k) => k !== kw);
  list.unshift(kw);
  if (list.length > 8) list = list.slice(0, 8);
  localStorage.setItem(yangHistoryKey, JSON.stringify(list));
}

function yangRenderHistory() {
  const box = document.getElementById('yang_history');
  const list = yangGetHistory();
  if (!list.length) {
    box.innerHTML = '';
    return;
  }
  box.innerHTML = `<span class="yang_history_title">搜索历史：</span>` +
    list.map((k) => `<span class="yang_history_tag" data-kw="${yangEscape(k)}">${yangEscape(k)}</span>`).join('') +
    `<button class="yang_history_tag" id="yang_clear_history" style="color:#999">清空</button>`;

  box.querySelectorAll('.yang_history_tag[data-kw]').forEach((t) => {
    t.addEventListener('click', () => {
      yangSearchState.kw = t.dataset.kw;
      yangSearchState.page = 1;
      yangDoSearch();
    });
  });
  const clearBtn = document.getElementById('yang_clear_history');
  if (clearBtn) clearBtn.addEventListener('click', () => {
    localStorage.removeItem(yangHistoryKey);
    yangRenderHistory();
  });
}

async function yangDoSearch() {
  const kw = yangSearchState.kw;
  const { type, page, size } = yangSearchState;
  document.getElementById('yang_search_title').textContent = `搜索「${kw}」`;
  const box = document.getElementById('yang_result_box');
  box.innerHTML = '<div class="yang_loading"><span class="yang_spinner"></span></div>';

  try {
    if (type === 'song') {
      const data = await yangApiService.songSearch(kw, page, size);
      yangSearchState.total = data.total;
      document.getElementById('yang_search_sub').textContent = `找到 ${data.total} 首歌曲`;
      if (!data.list.length) {
        box.innerHTML = '<div class="yang_empty">没有找到相关歌曲</div>';
      } else {
        box.innerHTML = '<div class="yang_song_list"></div>';
        yangRenderSongList(box.firstElementChild, data.list);
        yangPlayer.queue = data.list;
      }
    } else {
      const data = await yangApiService.playlistSearch(kw, page, size);
      yangSearchState.total = data.total;
      document.getElementById('yang_search_sub').textContent = `找到 ${data.total} 个歌单`;
      if (!data.list.length) {
        box.innerHTML = '<div class="yang_empty">没有找到相关歌单</div>';
      } else {
        box.innerHTML = `<div class="yang_card_grid">` +
          data.list.map((p) => `
            <a class="yang_playlist_card" href="detail.html?id=${p.id}">
              ${yangCoverHtml(p.cover, 'playlists')}
              <span class="yang_play_count">${yangIcons.play} ${yangFormatCount(p.play_count)}</span>
              <div class="yang_card_name">${yangEscape(p.name)}</div>
            </a>`).join('') + `</div>`;
      }
    }
    yangRenderPagination();
  } catch (e) {
    box.innerHTML = '<div class="yang_empty">搜索失败</div>';
  }
}

function yangRenderPagination() {
  const box = document.getElementById('yang_pagination');
  const { page, size, total } = yangSearchState;
  const pages = Math.ceil(total / size) || 1;
  if (pages <= 1) {
    box.innerHTML = '';
    return;
  }
  let html = `<button class="yang_page_btn" data-p="${page - 1}" ${page <= 1 ? 'disabled' : ''}>上一页</button>`;
  for (let i = 1; i <= pages; i++) {
    html += `<button class="yang_page_btn ${i === page ? 'yang_active' : ''}" data-p="${i}">${i}</button>`;
  }
  html += `<button class="yang_page_btn" data-p="${page + 1}" ${page >= pages ? 'disabled' : ''}>下一页</button>`;
  box.innerHTML = html;
  box.querySelectorAll('.yang_page_btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = Number(btn.dataset.p);
      if (p < 1 || p > pages) return;
      yangSearchState.page = p;
      yangDoSearch();
      document.getElementById('yang_main').scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

// 初始化选项卡
function yangInitTabs() {
  const box = document.getElementById('yang_result_tabs');
  box.querySelectorAll('.yang_tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      box.querySelectorAll('.yang_tab').forEach((t) => t.classList.remove('yang_active'));
      tab.classList.add('yang_active');
      yangSearchState.type = tab.dataset.type;
      yangSearchState.page = 1;
      yangDoSearch();
    });
  });
}

// 入口
const yangKw = (new URLSearchParams(location.search).get('kw') || '').trim();
if (yangKw) {
  yangSearchState.kw = yangKw;
  yangSaveHistory(yangKw);
  yangRenderHistory();
  yangInitTabs();
  yangDoSearch();
} else {
  yangSearchState.kw = '';
  yangRenderHistory();
  yangInitTabs();
  document.getElementById('yang_search_title').textContent = '搜索音乐、歌手、歌单';
  document.getElementById('yang_search_sub').textContent = '请在顶部搜索框输入关键词';
  document.getElementById('yang_result_box').innerHTML = '';
}

// 顶栏搜索框同步（输入后跳转本页）
setTimeout(() => {
  const input = document.getElementById('yang_top_search_input');
  if (input) {
    input.value = yangSearchState.kw;
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const kw = input.value.trim();
        if (kw) {
          yangSearchState.kw = kw;
          yangSearchState.page = 1;
          yangSaveHistory(kw);
          yangRenderHistory();
          yangDoSearch();
          history.replaceState(null, '', `search.html?kw=${encodeURIComponent(kw)}`);
        }
      }
    });
  }
}, 0);
