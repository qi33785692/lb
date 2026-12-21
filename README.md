# 豪华圣诞树 · 圣诞特别版

纯前端实现的圣诞树主题页面，附带一个零依赖的 Node 本地静态服务器，用来在电脑上直接预览效果。

## 运行

**方式一：直接打开页面**

双击 `index.html`，用浏览器打开即可。

**方式二：本地服务器预览**

```bash
node server.js
```

然后访问 http://localhost:8080/

## 目录结构

```
marry/
├─ index.html   # 页面主文件（HTML + CSS + JS 全在里面）
├─ server.js    # 本地静态服务器（Node.js，零依赖，默认端口 8080）
└─ .gitignore
```

## 照片资源

仓库里**没有附带图片**。页面会自动扫描 `./images/` 目录并挂到圣诞树上，把自己的照片放进去就能显示，例如：

```
images/
├─ ky1.jpg
├─ ky2.jpg
└─ ky3.jpg
```

对应代码里的预加载列表在 `index.html` 的 `CONFIG.preload.images`；同时它还会自动尝试 `./images/(1).jpg` ~ `(200).jpg`，找不到就静默跳过。

所以即使没有 `images/` 目录，页面也能正常打开，只是树上不会出现照片。

## 说明

- `server.js` 中引用的是 `./Index.html`（首字母大写）。在 Windows / macOS 这类大小写不敏感的系统上可以正常工作；如果部署到 Linux 等大小写敏感的环境，需要改成 `./index.html`。
- 使用 VS Code 时，也可以配合 Live Preview / Live Server 插件直接预览页面。
- 纯静态页面，不需要构建，也没有第三方依赖。
