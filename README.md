# 辰小右个人主页

基于 `Next.js` (`App Router` + 静态导出)构建, 经 `gemini-frontend-design` 重构的个人工程档案与生活坐标单页站点, 聚焦测试开发, 自动化回归, `CI` 质量门禁, 稳定性巡检, 并收录<人生的坐标>四城四季手绘原画. 正式站点由 `GitHub Pages` 托管: [https://chenxiaoyou.github.io](https://chenxiaoyou.github.io).

## 设计体系

- **视觉方向**: 精密校验工程档案( Precision Verification Dossier), 浅色工程纸灰 `#F3F4F1` + 铁石墨黑 `#121619` + 校验翠绿 `#0D7A5F`, 深色曜石炭黑 `#0C1012` + 荧光翠绿 `#34D399`, 底部以全宽深曜石联系区收尾; 支持首屏防闪色与深浅色/中英文一键持久化切换
- **字体与层级**: 双字体系统 `Space Grotesk`(展示/标题) + `Plus Jakarta Sans`(正文与中文系统无衬线搭配, 数字采用 `tabular-nums`); 正文严格遵循 3 级字号体系( `--text-heading` / `--text-body` / `--text-sm`)
- **构建内联**: `public/tokens.css`, `public/base.css`, `app/globals.css` 在构建期直接内联进 `HTML` `<head>`, 避免静态导出样式闪烁与布局偏移

## 页面结构

- 首页 `/`: 专注展示个人简历与工程能力, 顶部导航栏与底部栏提供"人生坐标"入口直达 `/coordinates/`.
- 独立画廊 `/coordinates/`: 采用"左侧具体城市地标 + 右侧实景地理交互地图"双栏布局, 地图上以流动箭头呈现 `扬州 → 南京 → 北京 → 苏州` 轨迹, 点击坐标可切换对应城市的 13 处手绘地标原画, 支持返回简历.
- 兼容路径 `/archive/`: 保留静态自动跳转回 `/`.

| 路由 / 篇章 | 组件 | 说明 |
| --- | --- | --- |
| `/` 首屏抬头与能力工作台 | `OpeningDossier.tsx` | 个人头像, 定位, 简介, 简历下载, 核心工具栈与全宽交互式三段质量防线工作台 |
| `/` 工程实践与履历 | `Resume.tsx` | **做过什么**(分段筛选 + 粘性动态架构链路图)与 **背景与履历**(字节跳动职责, 北邮/南邮学历与座右铭) |
| `/coordinates/` 人生的坐标 | `LifeCoordinates.tsx` | 左侧具体城市地标画廊(4 城 13 处手绘地标) + 右侧中国东部实景地貌交互地图与流动轨迹箭头 |
| 公共深色联系页脚 | `SiteFooter.tsx` | 邮箱直链, 一键复制, 简历/`GitHub` 入口与法务声明 |

## 本地开发

```bash
npm install
npm run dev
```

类型检查, 静态导出与自动化验收:

```bash
npm run check
npm run build
npm test
```

## `GitHub Pages` 发布

推送 `main` 后 `.github/workflows/deploy.yml` 自动执行静态导出( `out/`)并发布到 `gh-pages` 分支.
