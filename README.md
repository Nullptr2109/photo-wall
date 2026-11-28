# 花园里的光 · 图片墙

独立的 Svelte 5 + Vite + TypeScript 项目。从上一版静态页面迁移，保留当前 14 个位置的螺旋布局、透明留白、边框/预览切换、尺寸提示、作品详情及 PDF 导出。

## 本地运行

在此目录执行（Node.js 20.12+）：

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。Vite 项目需要 HTTP 服务，不再直接双击源代码中的 index.html。

```sh
npm run check       # Svelte 和 TypeScript 检查
npm run build       # 生成 build/，不会覆盖上级的原静态页面
npm run preview     # 预览生产构建
npm run format      # 统一代码格式
```

## 代码结构

- `src/App.svelte`：页面组合、Svelte 5 `$state` 状态、工具栏及导出反馈。
- `src/components/PhotoWall.svelte`：以厘米坐标渲染照片和浅色边框。
- `src/components/ArtworkDialog.svelte`：作品详情弹窗，支持 Escape 关闭。
- `src/lib/gallery.ts`：画墙尺寸、作品目录、图片路径、螺旋布局，调整排布优先修改这里。
- `src/lib/types.ts`：作品、照片位置、显示选项类型。
- `src/lib/exportPdf.ts`：独立导出模块；不读取或修改页面 DOM 状态。
- `src/app.css`：页面公共样式及移动端、打印样式。
- `public/art/`：本地作品和背景图片，运行与导出无需外部图片服务。

布局坐标以左上角为原点，单位统一为 cm。中央竖图中心为 `(40, 30)`，画墙为 `80 × 60`，照片尺寸为 `15 × 10` 或 `10 × 15`。每个位置拥有独立 ID，同一作品可以出现在多个位置。

## 导出与迁移边界

PDF 保留原来的导出行为：单页 80 × 60 cm、4000 × 3000 像素，跟随边框/图片预览和背景开关，不包含尺寸提示。此次仅拆分为带类型的独立模块，没有重新设计 PDF 排版，也未覆盖上级目录的已有 PDF。

背景由原画中无人物的天空、草地片段拼接淡化，不是 AI 无痕修复。图片来源保留在作品目录中，通过详情弹窗访问。

上级 `dist/index.html` 是恢复的独立静态入口。迁移验证时误触根项目构建，部分旧静态文件及历史 PDF 被清理；历史 PDF 未重新生成。不要在根目录执行构建：其默认清理 dist 的行为会删除本项目。仓库根 `.gitignore` 当前忽略整个 `dist`，因此本项目也不会自动被 Git 跟踪；如需提交，请自行调整该规则或将项目移入源码目录。
