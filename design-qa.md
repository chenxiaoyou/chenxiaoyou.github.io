# 交互设计验收

概念图与实装截图

- 延迟超限，深色首页  [exec-f7148eec-4608-417c-9396-b9530ce9ea58.png](/Users/chenxiaoyou/.codex/generated_images/01a2b04b-f3c4-7033-a346-30100cf337b0/exec-f7148eec-4608-417c-9396-b9530ce9ea58.png)  [finalGate.jpg](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/finalGate.jpg)
- 工具权限层，浅色项目页  [exec-0e3d5efe-335f-4711-aac6-f9e288d2613d.png](/Users/chenxiaoyou/.codex/generated_images/01a2b04b-f3c4-7033-a346-30100cf337b0/exec-0e3d5efe-335f-4711-aac6-f9e288d2613d.png)  [finalModel.jpg](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/finalModel.jpg)
- 苏州夏季，浅色画册  [exec-6afe3625-5e4c-46fe-ae66-832150b7cc6e.png](/Users/chenxiaoyou/.codex/generated_images/01a2b04b-f3c4-7033-a346-30100cf337b0/exec-6afe3625-5e4c-46fe-ae66-832150b7cc6e.png)  [finalBook.jpg](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/finalBook.jpg)

桌面视口为 1440 × 900 CSS px。概念图为 1586 × 992，浏览器截图为 1425 × 891，按 1 倍像素对齐，比较时将整张图等比缩至同宽。另检查了 375 × 812 和 390 × 844 手机布局。

## 核对记录

- 首页最初的玻璃门周围有矩形黑底。修正画布与门的混合顺序后，深色首屏的蓝色粒子进入透明门体，超出 26 ms 的标签与橙色撞击点同时可见。首屏保留站内导航、个人介绍、简历和两种故障案例。英文手机画面的标签已经移到节点下方。
- 项目页第一版顶部模型盖住权限图标。调高选中图层的绘制顺序，放宽桌面模型容器，四个按钮分别对应项目的四层架构。项目名称、说明和示例使用站内文案，界面沿用系统中文字体与等宽代码字体。手机下方依次显示请求和决策按钮。
- 坐标页初版在较矮桌面屏幕上裁掉路线，在手机显示两组城市导航。根据视口高度约束书页宽度并收起重复导航后，苏州图、纸船和四季控件可同屏操作。城市题字与影片名沿用原站。插画与概念图的建筑、荷花和夕照一致，纸船上增加了播放按钮。
- 浏览器回归覆盖延迟预算边界和报告、模型拖动复位与授权选择、触摸翻页、键盘切换与历史回退。内置浏览器实测纸船播放与暂停。设备测试使用浏览器模拟。

final result: passed

## 首页插画与响应式布局

[选定稿](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/kettu-study/cat-flight-v1-markings.png) · [初版对照](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/kettu-study/implementation/first-compare.jpg) · [最终对照](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/kettu-study/implementation/final-compare.jpg) · [宽屏深色](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/kettu-study/implementation/final-dark-1280.jpg) · [手机两种主题](/Users/chenxiaoyou/.codex/visualizations/2026/12/26/01a2b04b-f3c4-7033-a346-30100cf337b0/kettu-study/implementation/mobile-pair.jpg)

左侧为 897 × 1754 的选定稿，右侧为调整前在 Chrome 中的 897 × 1775 全页截图。两侧按相同宽度和 1 倍像素比排列。后续已移除折叠入口，案例、个人介绍、项目、技术栈、经历和发布演示均直接显示。

- 首版中文标题偏细，文章多出一行，项目插画相应下移。复验时标题已加重，文章按发布日期取前三篇。文章栏和项目标题左沿均在约 63 像素处。页面使用站内真实标题与链接，保留原站图标、人生坐标、简历及页脚导航。
- 保留黑白猫额头的不对称白斑、纸飞机和暖窗。手机、平板、宽屏各有对应首图，夜景沿用相同构图。检查 320 至 1440 像素的 14 组视口、语言和配色，页面没有横向溢出。浏览器只请求当前尺寸和主题对应的首图与项目图。
- 英文导航在有滚动条的窄窗口贴近右边缘。缩小间距后，320 像素窗口内可用宽度 305 像素，菜单按钮右边缘为 293 像素，英文标题保持单行。手机页脚链接移到画面下方。
- 浏览器回归在首页初次加载时检查各栏目可见性，并检查手机菜单跳转、技术栈和经历锚点定位、项目筛选及发布演示。
- 在本地开发服务中从首页进入人生坐标，用 1440 像素和 390 像素视口依次翻到扬州、南京、北京、苏州，确认每页立体书均显示对应城市的插图。
- 本地构建与站内链接检查通过，浏览器回归通过，22 组 axe 检查未报告违规。Lighthouse 检查的 12 个地址均达到 95 分门槛。

final result: passed
