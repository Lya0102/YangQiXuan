/*
 * 姓名：杨祺轩
 * 学号：24002120109
 * 时间：2026-12-02
 * 说明：接口调用统一管理模块。
 *       全站所有前后端接口调用都集中在此文件，统一走 common.js 中的 yangApi() 发送请求，
 *       便于查看、维护与答辩讲解（每个方法对应一个 RESTful 接口）。
 */

const yangApiService = {
  // ==================== 歌曲接口 ====================
  /** 歌曲列表（分页，kw 可选搜索） */
  songList({ page = 1, size = 10, kw = '' } = {}) {
    const p = new URLSearchParams({ page, size });
    if (kw) p.set('kw', kw);
    return yangApi(`/api/song/list?${p.toString()}`);
  },
  /** 歌曲详情（按 id） */
  songDetail(id) {
    return yangApi(`/api/song/detail?id=${id}`);
  },
  /** 歌曲搜索 */
  songSearch(kw, page = 1, size = 10) {
    return yangApi(`/api/song/search?kw=${encodeURIComponent(kw)}&page=${page}&size=${size}`);
  },
  /** 新增歌曲（后台，需登录） */
  songAdd(data) {
    return yangApi('/api/song', { method: 'POST', body: data });
  },
  /** 修改歌曲（后台，需登录） */
  songUpdate(id, data) {
    return yangApi(`/api/song/${id}`, { method: 'PUT', body: data });
  },
  /** 删除歌曲（后台，需登录） */
  songDelete(id) {
    return yangApi(`/api/song/${id}`, { method: 'DELETE' });
  },

  // ==================== 歌单接口 ====================
  /** 歌单列表（分页，tag 分类筛选） */
  playlistList({ page = 1, size = 8, tag = '' } = {}) {
    const p = new URLSearchParams({ page, size });
    if (tag && tag !== '全部') p.set('tag', tag);
    return yangApi(`/api/playlist/list?${p.toString()}`);
  },
  /** 歌单详情（含歌曲列表） */
  playlistDetail(id) {
    return yangApi(`/api/playlist/detail?id=${id}`);
  },
  /** 歌单搜索 */
  playlistSearch(kw, page = 1, size = 8) {
    return yangApi(`/api/playlist/search?kw=${encodeURIComponent(kw)}&page=${page}&size=${size}`);
  },
  /** 新增歌单（后台，需登录） */
  playlistAdd(data) {
    return yangApi('/api/playlist', { method: 'POST', body: data });
  },
  /** 修改歌单（后台，需登录） */
  playlistUpdate(id, data) {
    return yangApi(`/api/playlist/${id}`, { method: 'PUT', body: data });
  },
  /** 删除歌单（后台，需登录） */
  playlistDelete(id) {
    return yangApi(`/api/playlist/${id}`, { method: 'DELETE' });
  },

  // ==================== 用户接口 ====================
  /** 注册 */
  register(data) {
    return yangApi('/api/user/register', { method: 'POST', body: data });
  },
  /** 登录（返回 token 与用户信息） */
  login(data) {
    return yangApi('/api/user/login', { method: 'POST', body: data });
  },
  /** 获取当前登录用户信息 */
  userInfo() {
    return yangApi('/api/user/info');
  },
  /** 用户列表（后台，需登录） */
  userList({ page = 1, size = 10, kw = '' } = {}) {
    const p = new URLSearchParams({ page, size });
    if (kw) p.set('kw', kw);
    return yangApi(`/api/user/list?${p.toString()}`);
  },
  /** 新增用户（后台，需登录） */
  userAdd(data) {
    return yangApi('/api/user', { method: 'POST', body: data });
  },
  /** 修改用户（后台，需登录） */
  userUpdate(id, data) {
    return yangApi(`/api/user/${id}`, { method: 'PUT', body: data });
  },
  /** 删除用户（后台，需登录） */
  userDelete(id) {
    return yangApi(`/api/user/${id}`, { method: 'DELETE' });
  },

  // ==================== 评论接口 ====================
  /** 评论列表（按歌单；不传 playlistId 时返回全部评论，供后台管理） */
  commentList(playlistId) {
    return playlistId ? yangApi(`/api/comment/list?playlistId=${playlistId}`) : yangApi('/api/comment/list');
  },
  /** 发布评论（需登录） */
  commentAdd(data) {
    return yangApi('/api/comment', { method: 'POST', body: data });
  },
  /** 删除评论（后台，需登录） */
  commentDelete(id) {
    return yangApi(`/api/comment/${id}`, { method: 'DELETE' });
  },

  // ==================== 统计接口 ====================
  /** 统计总览（仪表盘图表数据） */
  statOverview() {
    return yangApi('/api/stat/overview');
  },

  // ==================== AI 接口 ====================
  /** AI 音乐助手问答 */
  aiChat(message) {
    return yangApi('/api/ai/chat', { method: 'POST', body: { message } });
  },
};
