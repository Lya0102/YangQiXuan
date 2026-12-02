# 网易云音乐电脑版还原网站

《高级网页设计 I》三级项目 —— 使用 HTML5 + CSS3 + 原生 JavaScript + Node.js/Express/SQLite 一比一还原网易云音乐电脑版网站。

- 姓名：杨祺轩
- 学号：24002120109
- 后端路径：路径 A（Node.js + Express + SQLite 真实数据库）

## 项目概况

本项目以网易云音乐电脑版为原型，实现前后端分离的完整音乐网站，包含 **8 个前台页面** 与 **后台管理系统**（仪表盘 + 4 个实体管理）。主数据（歌单列表、歌曲列表、详情、评论）均由 JSON 接口驱动渲染。

## 技术架构

- 前端：HTML5 + CSS3（Flex/Grid、transition/animation/canvas 动效）+ 原生 JavaScript（ES6+，fetch 数据驱动）
- 后端：Node.js + Express + SQLite（Node 内置 `node:sqlite`，无需额外原生依赖）
- 鉴权：HMAC 签名 token + 密码 scrypt 加密存储
- 图表：ECharts（本地化引入，`js/lib/echarts.min.js`）
- AI：服务端调用大模型（DeepSeek 兼容接口，密钥不暴露前端）

## 本地运行步骤

1. 进入后端目录并安装依赖：
   ```bash
   cd backend
   npm install
   ```
2. 启动服务：
   ```bash
   npm start
   ```
3. 浏览器访问：<http://localhost:3109>

> 首次启动会自动创建 SQLite 数据库（`backend/data.sqlite`）并写入种子数据（32 首歌、12 个歌单、2 个用户、8 条评论）。

### 测试账号

| 角色 | 用户名 | 密码 |
| --- | --- | --- |
| 前台用户 | `yangqixuan` | `123456` |
| 管理员 | `admin` | `admin123` |

## 功能清单

### 前台页面（8 页）
| 页面 | 说明 |
| --- | --- |
| index.html | 首页：导航、轮播图、推荐歌单、最新音乐、排行榜 |
| list.html | 歌单列表页：分类筛选（tab）、卡片列表、分页 |
| detail.html | 歌单详情页：URL 传参、歌曲列表、评论、相关推荐 |
| login.html | 登录：表单校验、图形验证码、密码加密、状态保持 |
| register.html | 注册：正则校验、图形验证码、注册接口 |
| search.html | 搜索结果页：关键词搜索、结果过滤、搜索历史 |
| profile.html | 个人中心：用户信息、收藏歌单、设置 |
| about.html | 关于页：项目介绍、技术栈、运行说明 |

### 后台管理（单独计算）
- 仪表盘：ECharts 图表（分类歌单饼图、近 7 天新增折线），数据来自统计接口
- 歌曲管理 / 歌单管理 / 用户管理：列表、搜索、分页、新增、编辑、删除
- 评论管理：列表、删除

### JavaScript 效果（≥6 个）
轮播图、tab 选项卡、滚动监听（返回顶部）、本地存储（搜索历史/收藏/token）、表单校验、搜索过滤、分页。

### 动画（≥3 处，覆盖 transition / animation / canvas）
卡片悬停（transition）、轮播指示点呼吸（animation）、图形验证码绘制（canvas）。

## 图片占位说明

当前项目中的图片均已预留占位符（封面缺失时显示 `♪` 音乐符号）。后续补充图片时，请按以下目录与命名放置：

- 歌曲封面：`images/covers/cover_1.jpg` ~ `cover_32.jpg`
- 歌单封面：`images/playlists/playlist_1.jpg` ~ `playlist_12.jpg`
- 首页轮播图：`index.html` 中 `.yang_banner_item` 四个占位块

放置后刷新页面即可自动显示，无需改动代码。

## AI 大模型调用说明

项目接入「AI 音乐助手」（页面右下角悬浮入口），后端通过 `/api/ai/chat` 调用大模型实现歌曲/歌单智能推荐。密钥配置于 `backend/config.js` 的 `AI.API_KEY`，未配置时自动降级为本地模拟回复，保证演示可运行。
