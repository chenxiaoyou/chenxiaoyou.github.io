码农辰小右的自留地.

<https://www.chenxiaoyou.com/>

## 人生的坐标性能监测

在 Vercel 项目的 Runtime Logs 搜索 `coordinates-performance`。按 `city`、`screen`、`network` 和 `metric` 分组，查看 `ms` 的第 75 百分位。LCP 和 INP 归入进入页面时的城市。翻页耗时 `turn` 归入目标城市，从选择城市计至插画解码并经过一次绘制机会，每次访问最多记录 8 次。样本量和可回查的时间范围取决于实际访问和日志保留期。

翻页样本还包含三个阶段的估算耗时。`waitMs` 从选择到资源就绪，包含连翻等待和剩余下载时间。`decodeMs` 计至解码承诺完成，`paintMs` 计至下一次绘制机会。三者之和为 `ms`。`cache` 按浏览器资源计时区分选择前已加载（ready）、本次命中缓存（cache）、发生网络传输（network）和缺少计时（unknown）。缺少计时时，资源等待可能计入解码阶段。

画廊切换的 `gallery` 和灯箱高清图的 `lightbox` 记录选图到解码完成并经过绘制机会的时间，两项合计每页最多 8 条。对照 `cache` 分组查看图片是否提前就绪。视频的 `firstFrame` 从播放器发出播放事件计至首帧回调，缺少回调支持时用 `playing` 估算。视频分段请求尚未结束时缓存状态可能为 `unknown`。独立短片页使用 `city=film`。按 `height` 区分 540、720 和 1080 三档。

首次播放结束、页面切到后台或离开时，`playback` 记录可见播放期间的缓冲次数 `stalls` 和累计等待毫秒数 `ms`，排除首帧等待、手动暂停和跳播。用 `stalls > 0` 的样本占比估算卡顿率。每页最多各一条首帧和播放汇总。

运行 `node scripts/check-coordinate-media.mjs` 可在当前网络连续两次读取正式站首图和三档短片的前 64 KB。对比 GitHub Actions 中同一步骤的 `edge`、`cache`、`ttfb` 和 `total`。时间单位为毫秒。相同版本号的 MP4 使用一年缓存，更新成片时需递增文件名中的版本号。

仅在正式域名采集。浏览器开启「请勿跟踪」或全局隐私控制时停用。设置 `PUBLIC_COORDINATES_RUM=1` 并重新构建可开启性能采集。
