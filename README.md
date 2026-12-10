# 辰小右个人主页

基于 Next.js（App Router + 静态导出）构建、经 `gemini-frontend-design` 重新设计的个人简历与工程档案主页，面向测试开发、自动化回归、CI 质量门禁与稳定性巡检方向的个人展示。正式站点由 GitHub Pages 托管：[https://chenxiaoyou.github.io](https://chenxiaoyou.github.io)。

## 设计体系

- **视觉方向**：建筑工程档案风格（Architectural Engineering Dossier），浅色石灰纸面 `#F4F5F2` + 铁墨主字 `#11161C` + 蓝图钴蓝 `#1447E6`，搭配深海蓝图暗黑主题 `#0C1118` 与全宽深墨页脚收尾；支持导航栏一键切换深浅色并持久化到 `site-theme`，首帧渲染前防闪色
- **字体与层级**：双字体系统 `Space Grotesk`（展示/标题）+ `Plus Jakarta Sans`（正文与中文系统无衬线搭配），数据与日期统一采用 `tabular-nums`；正文严格控制在 3 个字号层级（`--text-heading` / `--text-body` / `--text-sm`）
- 简历抬头的「进入工程档案」按钮打开可重播的质量防线示意图，串起自动化回归、CI 质量门禁与稳定性巡检。切换项目时会播放对应的架构流程动效。系统开启「减少动态效果」时，流程图以静态呈现
- **构建内联**：`public/tokens.css`、`public/base.css`、`app/globals.css` 在构建期直接内联进 HTML `<head>`，避免静态导出的样式闪烁与布局偏移

## 页面结构

`/` 由 `app/page.tsx` 和 `components/Landing.tsx` 渲染。首页是一张简历，包含联系方式、个人简介、工作经历、教育经历、技术工具及项目记录，支持下载 PDF。

`/archive/` 由 `app/archive/page.tsx` 渲染，静态导出到 `out/archive/index.html`。

| 区块 | 组件 | 说明 |
| --- | --- | --- |
| 首屏档案 | `Hero.tsx` | 角色定位、项目入口和可交互的三段式质量防线示意图 |
| 正文履历 | `Resume.tsx` | **背景**（字节跳动经历 + 北邮/南邮学历与签名）+ **做过什么**（分段筛选 + 可交互架构流程图） |
| 联系页脚 | `SiteFooter.tsx` | 全宽深墨联系区 + 邮箱直链与一键复制 + 简历/GitHub 链接 + 法务声明 |

顶部导航 `SiteNav.tsx` 提供深浅主题与中英文切换。档案页还提供返回首页、章节导航、简历下载和移动端菜单。两页共用 `lib/resume.ts` 中的工作、教育和项目条目，中英文词典集中在 `lib/i18n.tsx`。

## 本地开发

```bash
npm install
npm run dev
```

类型检查、静态导出与自动化验收：

```bash
npm run check
npm run build
npm test
```

## GitHub Pages 发布

推送 `main` 后 `.github/workflows/deploy.yml` 自动执行静态导出（`out/`）并发布到 `gh-pages` 分支。
