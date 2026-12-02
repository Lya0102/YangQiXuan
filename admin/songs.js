/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后台-歌曲管理配置
 */
if (yangAdminCheck()) {
  yangAdminLayout('歌曲管理');
  yangAdminCrud({
    title: '歌曲管理',
    api: {
      list: (p) => yangApiService.songList(p),
      add: (d) => yangApiService.songAdd(d),
      update: (id, d) => yangApiService.songUpdate(id, d),
      remove: (id) => yangApiService.songDelete(id),
    },
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'name', label: '歌名' },
      { key: 'artist', label: '歌手' },
      { key: 'album', label: '专辑' },
      { key: 'duration', label: '时长', render: (r) => yangFormatTime(r.duration) },
      { key: 'play_count', label: '播放量', render: (r) => yangFormatCount(r.play_count) },
    ],
    fields: [
      { key: 'name', label: '歌名', type: 'text', required: true },
      { key: 'artist', label: '歌手', type: 'text', required: true },
      { key: 'album', label: '专辑', type: 'text' },
      { key: 'duration', label: '时长（秒）', type: 'number' },
      { key: 'cover', label: '封面文件名（如 cover_1.jpg）', type: 'text' },
      { key: 'play_count', label: '播放量', type: 'number' },
    ],
  });
}
