/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：后台-歌单管理配置
 */
if (yangAdminCheck()) {
  yangAdminLayout('歌单管理');
  yangAdminCrud({
    title: '歌单管理',
    api: {
      list: (p) => yangApiService.playlistList(p),
      add: (d) => yangApiService.playlistAdd(d),
      update: (id, d) => yangApiService.playlistUpdate(id, d),
      remove: (id) => yangApiService.playlistDelete(id),
    },
    columns: [
      { key: 'id', label: 'ID' },
      { key: 'name', label: '歌单名称' },
      { key: 'creator', label: '创建者' },
      { key: 'tag', label: '分类' },
      { key: 'play_count', label: '播放量', render: (r) => yangFormatCount(r.play_count) },
    ],
    fields: [
      { key: 'name', label: '歌单名称', type: 'text', required: true },
      { key: 'creator', label: '创建者', type: 'text' },
      { key: 'cover', label: '封面文件名（如 playlist_1.jpg）', type: 'text' },
      { key: 'tag', label: '分类', type: 'text' },
      { key: 'description', label: '简介', type: 'textarea' },
      { key: 'play_count', label: '播放量', type: 'number' },
    ],
  });
}
