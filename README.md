# 世界时钟 Web 应用（World Clock Web）

一个极简、轻量、即开即用的世界时钟单页应用（SPA）。

本项目基于 **Vue 3 + Vite + Tailwind CSS + Day.js**，支持多城市时钟实时显示、城市搜索添加/删除，以及本地持久化存储（LocalStorage）。

---

## 目录

- [项目简介](#项目简介)
- [核心特性](#核心特性)
- [技术栈](#技术栈)
- [项目结构](#项目结构)
- [本地开发](#本地开发)
- [生产构建与预览](#生产构建与预览)
- [部署指南](#部署指南)
  - [方案 A：Vercel（推荐）](#方案-a-vercel推荐)
  - [方案 B：Netlify](#方案-b-netlify)
  - [方案 C：Nginx 静态部署](#方案-c-nginx-静态部署)
- [运行机制说明](#运行机制说明)
- [可配置项](#可配置项)
- [常见问题（FAQ）](#常见问题faq)
- [后续可扩展方向](#后续可扩展方向)

---

## 项目简介

世界时钟 Web 应用用于在同一页面中按竖向列表查看多个城市当前时间，适合：

- 跨国团队沟通与会议安排
- 海外亲友时间关注
- 体育/电竞跨时区开播关注
- 偏好极简工具的用户

### 设计目标

- 极简界面：突出“时间”本身
- 零学习成本：打开即可使用
- 无账号、无后端：纯前端本地运行
- 高性能：实时更新且流畅
- 隐私友好：城市配置仅保存在浏览器本地

---

## 核心特性

- 默认本地时区首栏展示（不可删除）
- 多城市竖排卡片展示：城市名、日期、时间、与本地时差
- 实时走时（秒级更新）
- 城市搜索添加（支持中英文模糊匹配）
- 城市删除
- LocalStorage 持久化（刷新后恢复）
- 响应式布局（移动端/桌面端均可用）

---

## 技术栈

- 前端框架：Vue 3（Composition API + `<script setup>`）
- 构建工具：Vite 5
- 路由：Vue Router 4
- 样式：Tailwind CSS 3 + PostCSS + Autoprefixer
- 时区处理：Day.js + `utc` + `timezone`
- 存储：Web Storage API（LocalStorage）

---

## 项目结构

```text
world-clock-web/
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.js
│   ├── App.vue
│   ├── router/
│   │   └── index.js
│   ├── views/
│   │   ├── HomeView.vue
│   │   └── AboutView.vue
│   ├── components/
│   │   ├── ClockList.vue
│   │   ├── ClockCard.vue
│   │   └── AddCityModal.vue
│   ├── utils/
│   │   └── timeUtils.js
│   ├── data/
│   │   └── cityTimezones.json
│   └── assets/
│       └── style.css
└── public/
```

---

## 本地开发

### 1. 环境要求

- Node.js：`>=20`（建议 20 LTS）
- npm：`>=10`

### 2. 安装依赖

```bash
npm install
```

### 3. 启动开发服务器

```bash
npm run dev
```

默认会输出本地访问地址（通常为 `http://localhost:5173`）。

---

## 生产构建与预览

### 构建

```bash
npm run build
```

构建产物在 `dist/` 目录。

### 本地预览生产包

```bash
npm run preview
```

---

## 部署指南

本项目是标准的 Vite 静态站点，可部署到任何支持静态文件托管的平台。

### 方案 A：Vercel（推荐）

1. 将项目推送到 Git 仓库（GitHub/GitLab/Bitbucket）。
2. 在 Vercel 导入仓库。
3. 构建配置：
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. 点击部署。

说明：
- 本项目使用 `createWebHistory`（history 路由）。Vercel 通常可自动处理 SPA fallback。
- 若出现刷新 404，可添加 `vercel.json` 进行重写（见下方“SPA 路由回退”）。

### 方案 B：Netlify

1. 导入仓库或手动上传构建目录。
2. 构建配置：
   - Build command: `npm run build`
   - Publish directory: `dist`
3. 为避免 history 路由刷新 404，新增文件 `public/_redirects`（或部署配置中添加规则）：

```txt
/* /index.html 200
```

### 方案 C：Nginx 静态部署

#### 1. 在服务器构建或上传 `dist/`

```bash
npm ci
npm run build
```

将 `dist/` 上传到如 `/var/www/world-clock-web`。

#### 2. Nginx 配置示例

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/world-clock-web;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

#### 3. 重载 Nginx

```bash
sudo nginx -t
sudo systemctl reload nginx
```

---

## 运行机制说明

### 1) 单一时间源（关键设计）

- 全局仅维护一个 `setInterval`（位于根组件 `App.vue`）。
- 每秒更新一次 `currentTimestamp`。
- 所有时钟卡片订阅该时间戳并按各自时区渲染。
- 页面隐藏时暂停、恢复时重启，避免无意义资源消耗。

### 2) 时区计算

- 使用 Day.js 的 `utc` + `timezone` 插件。
- 时区基于 IANA 标识（如 `Asia/Shanghai`、`America/New_York`）。
- 不手动写 UTC 偏移，自动处理 DST（夏令时）。

### 3) 本地持久化

- 使用 LocalStorage 保存城市列表。
- 首次无数据时自动注入设备本地时区。
- 本地时区城市为固定首栏，不可删除。

---

## 可配置项

### 1) 城市候选列表

文件：`src/data/cityTimezones.json`

你可以在该文件中新增/删除城市条目：

```json
{
  "label": "纽约",
  "timezone": "America/New_York",
  "searchTerms": ["纽约", "new york", "nyc", "usa"]
}
```

字段说明：
- `label`：展示名称
- `timezone`：IANA 时区名
- `searchTerms`：模糊搜索关键词（建议含中英文）

### 2) 样式主题

文件：`src/assets/style.css` 和各 Vue 组件中的 Tailwind 类。

---

## 常见问题（FAQ）

### Q1：为什么显示时间和我手机/电脑不一致？

A：应用基于设备本地系统时间（`Date.now()`）。如果设备时间不准，显示结果也会偏差。

### Q2：刷新后城市没了？

A：请检查浏览器是否禁用了 LocalStorage，或是否处于隐私模式导致本地存储被清理。

### Q3：部署后刷新子路由 404？

A：这是 SPA history 路由常见问题。请在托管平台配置回退到 `index.html`（见上文部署章节）。

### Q4：离线能用吗？

A：首次加载后，核心时间计算和城市配置依赖本地缓存与本地时钟，断网情况下仍可正常查看时间。

---

## 后续可扩展方向

- 拖拽排序（Drag & Drop）
- 昼夜视觉区分（根据本地小时切换卡片风格）
- 深色模式（Dark Mode）
- 会议时间辅助（时区换算器）
- PWA（离线缓存增强）

---

如果你希望，我可以下一步再补一份：

- `DEPLOY.md`（针对 Vercel / Netlify / Nginx 的逐步图文命令版）
- `CONTRIBUTING.md`（开发规范 + 提交规范 + 发布流程）
