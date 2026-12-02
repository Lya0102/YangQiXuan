# 接口文档

统一响应格式：`{ "code": 0, "message": "ok", "data": ... }`；`code` 为 0 表示成功，401 表示未登录，其余为业务错误。

鉴权：登录后返回 token，后续请求在请求头携带 `Authorization: Bearer <token>`。

## 歌曲接口

### 1. 歌曲列表
- 方法/路径：`GET /api/song/list?page=1&size=10&kw=`
- 说明：分页列表，`kw` 可选用于模糊搜索
- 响应：
```json
{ "code": 0, "message": "ok", "data": { "total": 32, "page": 1, "size": 10, "list": [ { "id": 1, "name": "Love Story", "artist": "Taylor Swift", "album": "Fearless", "duration": 236, "cover": "cover_1.jpg", "play_count": 98213000 } ] } }
```

### 2. 歌曲详情
- 方法/路径：`GET /api/song/detail?id=1`
- 响应：`{ "code": 0, "data": { "id": 1, "name": "Love Story", ... } }`

### 3. 歌曲搜索
- 方法/路径：`GET /api/song/search?kw=Love Story&page=1&size=10`
- 响应：同列表结构

### 4. 新增歌曲（需登录）
- 方法/路径：`POST /api/song`，body：`{ "name", "artist", "album", "duration", "cover", "play_count" }`

### 5. 修改歌曲（需登录）
- 方法/路径：`PUT /api/song/:id`，body 同上

### 6. 删除歌曲（需登录）
- 方法/路径：`DELETE /api/song/:id`

## 歌单接口

### 7. 歌单列表
- 方法/路径：`GET /api/playlist/list?page=1&size=8&tag=流行`
- 响应：`{ "code": 0, "data": { "total": 12, "list": [ { "id": 1, "name": "霉霉精选珍藏", "creator": "云音乐官方", "tag": "流行", "play_count": 98213000 } ] } }`

### 8. 歌单详情（含歌曲列表）
- 方法/路径：`GET /api/playlist/detail?id=1`
- 响应：`{ "code": 0, "data": { "id": 1, "name": "...", "songs": [ ... ] } }`

### 9. 歌单搜索
- 方法/路径：`GET /api/playlist/search?kw=华语&page=1&size=8`

### 10. 新增 / 修改 / 删除歌单（需登录）
- `POST /api/playlist`、`PUT /api/playlist/:id`、`DELETE /api/playlist/:id`

## 用户接口

### 11. 注册
- 方法/路径：`POST /api/user/register`，body：`{ "username", "password", "nickname", "email" }`
- 响应：`{ "code": 0, "message": "注册成功", "data": null }`

### 12. 登录
- 方法/路径：`POST /api/user/login`，body：`{ "username", "password" }`
- 响应：`{ "code": 0, "data": { "token": "xxx.yyy", "user": { "id": 1, "username": "admin", "nickname": "管理员" } } }`

### 13. 获取当前用户（需登录）
- 方法/路径：`GET /api/user/info`

### 14. 用户列表 / 新增 / 修改 / 删除（需登录）
- `GET /api/user/list?page=1&size=10&kw=`、`POST /api/user`、`PUT /api/user/:id`、`DELETE /api/user/:id`

## 评论接口

### 15. 评论列表
- 方法/路径：`GET /api/comment/list?playlistId=1`

### 16. 发布评论（需登录）
- 方法/路径：`POST /api/comment`，body：`{ "playlist_id", "content" }`

### 17. 删除评论（需登录）
- 方法/路径：`DELETE /api/comment/:id`

## 统计接口

### 18. 统计总览（需登录）
- 方法/路径：`GET /api/stat/overview`
- 响应：`{ "code": 0, "data": { "songCount": 32, "playlistCount": 12, "userCount": 2, "commentCount": 8, "tagStat": [ { "name": "华语", "value": 1 } ], "trend": [ { "date": "2026-12-02", "count": 5 } ] } }`

## AI 接口

### 19. AI 音乐助手
- 方法/路径：`POST /api/ai/chat`，body：`{ "message": "推荐几首歌" }`
- 响应：`{ "code": 0, "data": { "reply": "...", "source": "llm" | "mock" } }`
