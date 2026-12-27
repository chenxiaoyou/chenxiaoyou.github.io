码农辰小右的自留地.

<https://www.chenxiaoyou.com/>

## 人生的坐标性能监测

在 Vercel 项目的 Runtime Logs 搜索 `coordinates-performance`。按 `city`、`screen`、`network` 和 `metric` 分组，查看 `ms` 的第 75 百分位。LCP 和 INP 归入进入页面时的城市。翻页耗时 `turn` 归入目标城市，从选择城市计至插画解码并经过一次绘制机会，每次访问最多记录 8 次。样本量和可回查的时间范围取决于实际访问和日志保留期。

翻页样本还包含三个阶段的估算耗时。`waitMs` 从选择到资源就绪，包含连翻等待和剩余下载时间。`decodeMs` 计至解码承诺完成，`paintMs` 计至下一次绘制机会。三者之和为 `ms`。`cache` 按浏览器资源计时区分选择前已加载（ready）、本次命中缓存（cache）、发生网络传输（network）和缺少计时（unknown）。缺少计时时，资源等待可能计入解码阶段。

仅在正式域名采集。浏览器开启「请勿跟踪」或全局隐私控制时停用。设置 `PUBLIC_VERCEL_ANALYTICS=0` 并重新构建可关闭采集。
