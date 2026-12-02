/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：歌单列表页脚本——分类筛选（tab）、卡片列表、分页
 */

yangRenderChrome();
yangInitGlobal();

const yangListState = {
  tag: '全部',
  page: 1,
  size: 10,
  total: 0,
};

const yangTags = ['全部', '流行', '乡村', '民谣', '电子'];

// 渲染分类选项卡
function yangRenderTabs() {
  const box = document.getElementById('yang_tag_tabs');
  box.innerHTML = yangTags
    .map(
      (t) => `<button class="yang_tab ${t === yangListState.tag ? 'yang_active' : ''}" data-tag="${t}">${t}</button>`
    )
    .join('');
  box.querySelectorAll('.yang_tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      yangListState.tag = tab.dataset.tag;
      yangListState.page = 1;
      yangRenderTabs();
      yangLoadPlaylists();
    });
  });
}

// 加载歌单列表
async function yangLoadPlaylists() {
  const box = document.getElementById('yang_playlist_grid');
  box.innerHTML = '<div class="yang_loading"><span class="yang_spinner"></span></div>';
  try {
    const { tag, page, size } = yangListState;
    const data = await yangApiService.playlistList({ page, size, tag });
    yangListState.total = data.total;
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
    yangRenderPagination();
  } catch (e) {
    box.innerHTML = '<div class="yang_empty">加载失败</div>';
  }
}

// 分页
function yangRenderPagination() {
  const box = document.getElementById('yang_pagination');
  const { page, size, total } = yangListState;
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
      yangListState.page = p;
      yangLoadPlaylists();
      document.getElementById('yang_main').scrollTo({ top: 0, behavior: 'smooth' });
    });
  });
}

yangRenderTabs();
yangLoadPlaylists();
