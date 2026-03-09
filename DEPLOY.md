# DEPLOY.md

世界时钟项目独立部署手册（可直接执行版）。

适用项目：`world-clock-web`（Vite + Vue3 SPA）

---

## 1. 部署前检查

在本地项目根目录执行：

```bash
npm install
npm run build
```

如果构建成功，会生成 `dist/` 目录。

建议同时本地预览：

```bash
npm run preview
```

---

## 2. 方案一：Vercel（推荐，最省事）

### 步骤

1. 将代码推送到 GitHub/GitLab/Bitbucket。  
2. 登录 [Vercel](https://vercel.com/)。  
3. 点击 `Add New Project`，导入仓库。  
4. 构建设置：
   - `Build Command`: `npm run build`
   - `Output Directory`: `dist`
5. 点击 `Deploy`。

### 可选：显式配置 SPA 路由回退

若出现刷新子路由 404，可在项目根目录添加 `vercel.json`：

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

重新部署即可。

---

## 3. 方案二：Netlify

### 方式 A：连接 Git 仓库自动部署

1. 登录 [Netlify](https://www.netlify.com/)。
2. `Add new site` -> `Import an existing project`。
3. 选择你的代码仓库。
4. 构建设置：
   - `Build command`: `npm run build`
   - `Publish directory`: `dist`
5. 点击 `Deploy site`。

### 方式 B：手动部署

1. 本地执行 `npm run build`。
2. 在 Netlify 控制台拖拽上传 `dist/` 目录。

### 关键：配置 SPA 路由回退

在项目 `public/_redirects` 新建文件并写入：

```txt
/* /index.html 200
```

然后重新构建部署。

---

## 4. 方案三：Nginx（自有服务器）

适用于 Linux 云服务器（Ubuntu/CentOS 等）。

### 4.1 服务器准备

安装 Nginx（Ubuntu 示例）：

```bash
sudo apt update
sudo apt install -y nginx
```

### 4.2 上传构建产物

本地先构建：

```bash
npm ci
npm run build
```

将 `dist/` 上传到服务器（示例）：

```bash
scp -r dist/* user@your-server:/var/www/world-clock-web/
```

如果目录不存在：

```bash
ssh user@your-server
sudo mkdir -p /var/www/world-clock-web
sudo chown -R $USER:$USER /var/www/world-clock-web
```

### 4.3 Nginx 站点配置

创建配置文件 `/etc/nginx/sites-available/world-clock-web`：

```nginx
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/world-clock-web;
    index index.html;

    # SPA history 路由回退
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 静态资源缓存
    location ~* \.(js|css|png|jpg|jpeg|gif|svg|ico|woff2?)$ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}
```

启用站点：

```bash
sudo ln -s /etc/nginx/sites-available/world-clock-web /etc/nginx/sites-enabled/world-clock-web
```

检查并重载：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### 4.4 配置 HTTPS（推荐）

安装 Certbot（Ubuntu）：

```bash
sudo apt install -y certbot python3-certbot-nginx
```

申请证书并自动改写 Nginx：

```bash
sudo certbot --nginx -d your-domain.com
```

证书续期检查：

```bash
sudo certbot renew --dry-run
```

---

## 5. 持续部署建议

### Vercel / Netlify

- 默认支持 Git Push 自动部署。
- 建议：
  - `main` 分支用于生产环境
  - `develop` 分支用于预览环境

### Nginx 服务器

推荐最简发布流程：

```bash
# 本地
npm ci
npm run build
rsync -avz --delete dist/ user@your-server:/var/www/world-clock-web/

# 服务器
sudo nginx -t && sudo systemctl reload nginx
```

---

## 6. 环境与构建建议

- Node.js 建议使用 20 LTS。
- CI 环境建议固定 Node 版本，避免构建差异。
- 部署前至少执行：

```bash
npm ci
npm run build
```

---

## 7. 故障排查

### 问题 1：刷新子路由报 404

原因：SPA history 路由未回退到 `index.html`。  
处理：按平台配置重写规则（Vercel rewrites / Netlify `_redirects` / Nginx `try_files`）。

### 问题 2：页面空白但无明显报错

处理顺序：

1. 浏览器控制台查看 JS 报错。  
2. 检查静态资源是否 200 返回。  
3. 确认部署目录是 `dist/`，不是项目根目录。  
4. 清除 CDN/浏览器缓存后重试。

### 问题 3：构建失败

处理：

```bash
rm -rf node_modules package-lock.json
npm install
npm run build
```

若 CI 失败，优先检查 Node 版本是否与本地一致。

---

## 8. 回滚策略（建议）

- Vercel/Netlify：直接回滚到上一条部署记录。
- Nginx：保留历史版本目录，例如：
  - `/var/www/world-clock-web/releases/2026-03-09-1200`
  - `/var/www/world-clock-web/current`（软链接）

发布时切换软链接并 reload Nginx，可快速回滚。

---

## 9. 最小上线清单（Checklist）

- [ ] `npm run build` 本地成功
- [ ] 生产站点首页可访问
- [ ] 子路由刷新不 404
- [ ] 移动端页面显示正常
- [ ] LocalStorage 持久化正常
- [ ] HTTPS 已开启（生产环境）

