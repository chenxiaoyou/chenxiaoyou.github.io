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
