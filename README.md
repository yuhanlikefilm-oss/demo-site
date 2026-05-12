# Image Batch Studio

完整的 **Electron + React + Vite + TailwindCSS** 本地桌面应用项目结构。

## 项目结构

```text
.
├─ electron/
│  ├─ main.cjs
│  └─ preload.cjs
├─ src/
│  ├─ App.jsx
│  ├─ index.css
│  └─ main.jsx
├─ index.html
├─ package.json
├─ postcss.config.cjs
├─ tailwind.config.cjs
└─ vite.config.js
```

## 运行命令

```bash
npm install
npm run dev
```

`npm run dev` 将自动启动 Vite，并在前端服务就绪后启动 Electron。

## 可用脚本

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run start`
