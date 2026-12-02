# agents.md —— 项目规则

> 本文档约定本项目的命名、目录与代码风格，供 AI 协作与后续维护统一遵守。

## 1. 命名约定（以本人姓拼音 `yang` 开头）

| 类型 | 规则 | 示例 |
| --- | --- | --- |
| CSS 类名 | 以 `yang_` 为前缀，小写下划线分隔 | `yang_topbar`、`yang_playlist_card` |
| 变量名 | 以 `yang` 为前缀，小驼峰 | `yangToken`、`yangListState` |
| 函数名 | 以 `yang` 为前缀，小驼峰 | `yangApi()`、`yangLoadRecommend()` |
| 表名 | 以 `yang_` 为前缀，小写单数 | `yang_user`、`yang_song` |
| 字段名 | 小写下划线 | `play_count`、`created_at` |
| CSS 文件名 | 本人姓名全拼 | `yangqixuan.css` |

## 2. 目录约定

```
project/
├── index.html / list.html / detail.html   # 前台页面
├── login.html / register.html             # 登录注册
├── profile.html / search.html / about.html
├── admin/                                 # 后台管理页面（单独计算）
├── css/yangqixuan.css                     # 全局样式
├── js/                                    # 公共脚本与各页面脚本
│   └── lib/echarts.min.js                 # 本地化图表库
├── images/                                # 图片素材（covers/ 封面、playlists/ 歌单封面）
├── backend/                               # Node.js + Express + SQLite 后端
└── agents.md / README.md                  # 项目说明
```

## 3. 代码风格约定

1. 前端使用 HTML5 + CSS3 + 原生 JavaScript（ES6+），禁用 Vue/React/jQuery/Bootstrap 及一切 CDN 在线资源。
2. 布局统一使用 Flex / Grid，不使用 float；`head` 中必须设置 viewport。
3. 每个文件头部注释写明：姓名、学号、时间、用途说明。
4. 接口统一返回 `{ code, message, data }` 结构，前端通过 `yangApi()` 统一处理。
5. 登录成功后 token 存入 localStorage/sessionStorage，后续请求在请求头携带 `Authorization: Bearer <token>`。
6. 图片、图标、字体全部本地；图标使用内联 SVG（自定义图标），图片缺失时显示 `♪` 占位符。
7. Git 提交信息使用 Conventional Commits 规范（feat / fix / docs 等前缀）。

## 4. 数据库实体

| 表名 | 说明 |
| --- | --- |
| `yang_user` | 用户（id, username, password, nickname, email, avatar, created_at） |
| `yang_song` | 歌曲（id, name, artist, album, duration, cover, play_count, created_at） |
| `yang_playlist` | 歌单（id, name, creator, cover, tag, description, play_count, created_at） |
| `yang_comment` | 评论（id, playlist_id, user_id, content, created_at） |
