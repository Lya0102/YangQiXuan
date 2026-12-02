/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：歌单详情页脚本——URL 传参、歌曲列表、评论、相关推荐
 */

yangRenderChrome();
yangInitGlobal();

// 从 URL 解析 id
const yangParams = new URLSearchParams(location.search);
const yangPlaylistId = Number(yangParams.get('id')) || 1;

let yangDetailSongs = [];

// 加载详情
async function yangLoadDetail() {
  const headBox = document.getElementById('yang_detail_head');
  const songBox = document.getElementById('yang_detail_songs');
  try {
    const data = await yangApiService.playlistDetail(yangPlaylistId);
    yangDetailSongs = data.songs || [];
    document.title = `${data.name} - 网易云音乐`;

    headBox.innerHTML = `
      <div class="yang_detail_head">
        ${yangCoverHtml(data.cover, 'playlists')}
        <div class="yang_detail_info">
          <span class="yang_detail_tag">${yangEscape(data.tag || '歌单')}</span>
          <h1 class="yang_detail_name">${yangEscape(data.name)}</h1>
          <div class="yang_detail_meta">
            <span class="yang_avatar">${yangEscape((data.creator || 'U').slice(0, 1))}</span>
            <span>${yangEscape(data.creator || '未知')}</span>
            <span>播放 ${yangFormatCount(data.play_count)}</span>
          </div>
          <p class="yang_detail_desc">${yangEscape(data.description || '暂无简介')}</p>
          <div class="yang_detail_actions">
            <button class="yang_btn yang_btn_primary" id="yang_play_all">${yangIcons.play} 播放全部</button>
            <button class="yang_btn" id="yang_like_btn">${yangIcons.heart} 收藏</button>
          </div>
        </div>
      </div>`;

    // 歌曲列表
    songBox.innerHTML = yangDetailSongs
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

    songBox.querySelectorAll('.yang_song_item').forEach((item) => {
      item.addEventListener('click', () => {
        const id = Number(item.dataset.id);
        const song = yangDetailSongs.find((s) => s.id === id);
        if (song) yangPlaySong(song, yangDetailSongs);
      });
    });

    // 播放全部
    document.getElementById('yang_play_all').addEventListener('click', () => {
      if (yangDetailSongs.length) yangPlaySong(yangDetailSongs[0], yangDetailSongs);
    });

    // 收藏（本地存储）
    yangInitLikeBtn(data);

    yangLoadComments();
    yangLoadRelated(data.tag);
  } catch (e) {
    headBox.innerHTML = `<div class="yang_empty">歌单不存在或加载失败</div>`;
  }
}

// 收藏（localStorage）
function yangInitLikeBtn(playlist) {
  const btn = document.getElementById('yang_like_btn');
  if (!btn) return;
  const key = 'yang_like_playlists';
  let likes = [];
  try {
    likes = JSON.parse(localStorage.getItem(key) || '[]');
  } catch (e) {
    likes = [];
  }
  const liked = likes.some((p) => p.id === playlist.id);

  function yangRender() {
    if (liked) {
      btn.innerHTML = `${yangIcons.heart} 已收藏`;
      btn.classList.add('yang_btn_primary');
    } else {
      btn.innerHTML = `${yangIcons.heart} 收藏`;
      btn.classList.remove('yang_btn_primary');
    }
  }
  yangRender();

  btn.addEventListener('click', () => {
    if (!yangAuth.isLogin()) {
      yangToast('请先登录');
      location.href = 'login.html';
      return;
    }
    if (liked) {
      likes = likes.filter((p) => p.id !== playlist.id);
      yangToast('已取消收藏');
    } else {
      likes.push({ id: playlist.id, name: playlist.name });
      yangToast('收藏成功');
    }
    localStorage.setItem(key, JSON.stringify(likes));
    yangRender();
  });
}

// 评论
async function yangLoadComments() {
  const box = document.getElementById('yang_comment_list');
  try {
    const list = await yangApiService.commentList(yangPlaylistId);
    if (!list.length) {
      box.innerHTML = '<div class="yang_empty">暂无评论，快来抢沙发～</div>';
      return;
    }
    box.innerHTML = list
      .map(
        (c) => `
      <div class="yang_comment_item">
        <div class="yang_comment_avatar">${yangEscape((c.nickname || c.username || 'U').slice(0, 1))}</div>
        <div class="yang_comment_body">
          <div class="yang_comment_user">${yangEscape(c.nickname || c.username)}</div>
          <div class="yang_comment_text">${yangEscape(c.content)}</div>
          <div class="yang_comment_time">${yangFormatDate(c.created_at)}</div>
        </div>
      </div>`
      )
      .join('');
  } catch (e) {
    box.innerHTML = '<div class="yang_empty">评论加载失败</div>';
  }
}

function yangInitCommentSubmit() {
  const input = document.getElementById('yang_comment_input');
  const btn = document.getElementById('yang_comment_submit');
  btn.addEventListener('click', async () => {
    if (!yangAuth.isLogin()) {
      yangToast('请先登录');
      location.href = 'login.html';
      return;
    }
    const content = input.value.trim();
    if (!content) {
      yangToast('评论内容不能为空');
      return;
    }
    try {
      await yangApiService.commentAdd({ playlist_id: yangPlaylistId, content });
      input.value = '';
      yangToast('评论成功');
      yangLoadComments();
    } catch (e) {
      yangToast(e.message);
    }
  });
}

// 相关推荐
async function yangLoadRelated(tag) {
  const box = document.getElementById('yang_related_grid');
  try {
    const data = await yangApiService.playlistList({ page: 1, size: 5 });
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
    box.innerHTML = '';
  }
}

yangLoadDetail();
yangInitCommentSubmit();
