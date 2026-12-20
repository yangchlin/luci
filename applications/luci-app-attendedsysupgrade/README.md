# luci-app-attendedsysupgrade

此应用允许在升级路由器固件时保留用户已安装的软件包。
为此，应用会向 *Attended SysUpgrade 服务器* 发送请求，服务器会返回一个包含所有先前已安装软件包的自定义镜像。

根据镜像不同，该过程需要 30 秒到 5 分钟不等，请耐心等待。

有关后端服务器以及如何自行托管服务器的更多信息，请访问项目页面：https://github.com/openwrt/asu
