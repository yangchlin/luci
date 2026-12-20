# luci-app-adblock-fast

[![OpenWrt](https://img.shields.io/badge/OpenWrt-Compatible-blueviolet)](https://openwrt.org)
[![Web 界面](https://img.shields.io/badge/Web_UI-Available-blue)](https://docs.mossdef.org/adblock-fast/)
[![轻量](https://img.shields.io/badge/Size-Lightweight-brightgreen)](https://openwrt.org/packages/pkgdata/adblock-fast)
[![许可证](https://img.shields.io/badge/License-AGPL--3.0--or--later-lightgrey)](https://github.com/stangri/adblock-fast/blob/master/LICENSE)

一个用于 OpenWrt 上快速、轻量的基于 DNS 的广告拦截器的 Web 界面，可与 dnsmasq、smartdns 或 unbound 配合使用。
它运行一次以处理并安装拦截列表，然后退出——从而保持较低的内存占用。

## 主软件包特性

- 运行时内存占用极低
- 并行下载和处理拦截列表
- 支持持久化缓存
- 可选的自定义拦截/放行列表 Web UI
- 重启后如果 DNS 解析失败则自动回滚

📚 **完整文档：**
[https://docs.mossdef.org/adblock-fast/](https://docs.mossdef.org/adblock-fast/)
