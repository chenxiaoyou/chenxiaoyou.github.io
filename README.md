码农辰小右的自留地.

<https://www.chenxiaoyou.com/>

## 人生的坐标性能监测

在 Vercel 项目的 Runtime Logs 搜索 `coordinates-performance`。按 `city`、`screen`、`network` 和 `metric` 分组，查看 `ms` 的第 75 百分位。LCP 和 INP 归入进入页面时的城市。翻页耗时 `turn` 归入目标城市，从选择城市计至插画解码并经过一次绘制机会，每次访问最多记录 8 次。样本量和可回查的时间范围取决于实际访问和日志保留期。

仅在正式域名采集。浏览器开启「请勿跟踪」或全局隐私控制时停用。上报内容限于上述五个字段。设置 `PUBLIC_VERCEL_ANALYTICS=0` 并重新构建可关闭采集。
