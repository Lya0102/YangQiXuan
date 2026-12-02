/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：频道页脚本——主播电台 / 歌手 / 新碟上架，数据由歌曲、歌单接口派生
 */

const yangChannelType = (new URLSearchParams(location.search).get('type') || 'radio').trim();

const yangChannelMeta = {
  radio: { title: '主播电台', sub: '热门电台节目 · 由歌单数据模拟展示' },
  artist: { title: '歌手', sub: '热门歌手及其专辑、代表作' },
  album: { title: '新碟上架', sub: '最新上架的专辑' },
};

document.body.dataset.page = yangChannelType;
yangRenderChrome();
yangInitGlobal();

// 按专辑分组（歌曲 -> 专辑聚合）
function yangGroupByAlbum(songs) {
  const map = new Map();
  songs.forEach((s) => {
    const key = s.album || '未知专辑';
    if (!map.has(key)) map.set(key, { name: key, artist: s.artist, cover: s.cover, count: 0, songs: [] });
    const item = map.get(key);
    item.count += 1;
    item.songs.push(s);
  });
  return [...map.values()];
}

// 按歌手分组（歌曲 -> 歌手聚合）
function yangGroupByArtist(songs) {
  const map = new Map();
  songs.forEach((s) => {
    const key = s.artist || '未知歌手';
    if (!map.has(key)) map.set(key, { name: key, cover: s.cover, count: 0, songs: [] });
    const item = map.get(key);
    item.count += 1;
    item.songs.push(s);
  });
  return [...map.values()];
}

// 专辑卡片网格
function yangAlbumCards(albums) {
  return `<div class="yang_card_grid">` + albums.map((a) => `
    <div class="yang_playlist_card">
      ${yangCoverHtml(a.cover, 'covers')}
      <div class="yang_card_name">${yangEscape(a.name)}</div>
      <div class="yang_card_desc">${yangEscape(a.artist)} · ${a.count} 首</div>
    </div>`).join('') + `</div>`;
}

// 主播电台：用歌单数据模拟电台节目
async function yangRenderRadio() {
  const data = await yangApiService.playlistList({ page: 1, size: 12 });
  const box = document.getElementById('yang_channel_box');
  box.innerHTML = `<div class="yang_card_grid">` + data.list.map((p) => `
    <a class="yang_playlist_card" href="detail.html?id=${p.id}">
      ${yangCoverHtml(p.cover, 'playlists')}
      <span class="yang_play_count">${yangIcons.play} ${yangFormatCount(p.play_count)}</span>
      <div class="yang_card_name">${yangEscape(p.name)}</div>
      <div class="yang_card_desc">主播 · ${yangEscape(p.creator || '')}</div>
    </a>`).join('') + `</div>`;
}

// 新碟上架：按专辑聚合展示
async function yangRenderAlbum() {
  const data = await yangApiService.songList({ page: 1, size: 100 });
  const albums = yangGroupByAlbum(data.list);
  document.getElementById('yang_channel_box').innerHTML = yangAlbumCards(albums);
}

// 歌手：歌手专题（头像 + 专辑 + 热门歌曲）
async function yangRenderArtist() {
  const data = await yangApiService.songList({ page: 1, size: 100 });
  const artists = yangGroupByArtist(data.list);
  const box = document.getElementById('yang_channel_box');
  let html = '';
  artists.forEach((a) => {
    const albums = yangGroupByAlbum(a.songs);
    html += `
      <div class="yang_artist_card">
        <div class="yang_artist_avatar">${yangCoverHtml(a.cover, 'covers')}</div>
        <div>
          <div class="yang_artist_name">${yangEscape(a.name)}</div>
          <div class="yang_artist_meta">${a.count} 首歌曲 · ${albums.length} 张专辑</div>
        </div>
      </div>
      <div class="yang_channel_block">
        <h3 class="yang_section_title">专辑</h3>
        <div style="margin-top:16px">${yangAlbumCards(albums)}</div>
      </div>
      <div class="yang_channel_block">
        <h3 class="yang_section_title">热门歌曲</h3>
        <div class="yang_song_list" style="margin-top:16px"></div>
      </div>`;
  });
  box.innerHTML = html;
  const songBox = box.querySelector('.yang_song_list');
  if (songBox) yangRenderSongList(songBox, data.list.slice(0, 12));
}

// 入口
async function yangInitChannel() {
  const meta = yangChannelMeta[yangChannelType] || yangChannelMeta.radio;
  document.title = `网易云音乐 - ${meta.title}`;
  document.getElementById('yang_channel_title').textContent = meta.title;
  document.getElementById('yang_channel_sub').textContent = meta.sub;
  const box = document.getElementById('yang_channel_box');
  box.innerHTML = '<div class="yang_loading"><span class="yang_spinner"></span></div>';
  try {
    if (yangChannelType === 'artist') await yangRenderArtist();
    else if (yangChannelType === 'album') await yangRenderAlbum();
    else await yangRenderRadio();
  } catch (e) {
    box.innerHTML = '<div class="yang_empty">加载失败，请稍后重试</div>';
  }
}

yangInitChannel();
