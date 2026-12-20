# luci-app-https-dns-proxy

[![OpenWrt](https://img.shields.io/badge/OpenWrt-Compatible-blueviolet)](https://openwrt.org)
[![Web 界面](https://img.shields.io/badge/Web_UI-Available-blue)](https://docs.mossdef.org/https-dns-proxy/)
[![解析器](https://img.shields.io/badge/Resolvers-40%2B%20Built--in-brightgreen)](https://docs.mossdef.org/https-dns-proxy/)
[![占用空间小](https://img.shields.io/badge/Size-~40KB-green)](https://github.com/stangri/https-dns-proxy)
[![许可证](https://img.shields.io/badge/License-MIT-lightgrey)](https://github.com/stangri/https-dns-proxy/blob/master/LICENSE)

一个用于 OpenWrt 上轻量、符合 RFC8484 的 DNS-over-HTTPS (DoH) 代理服务的 Web 界面。
包含可选的 `dnsmasq` 集成、自动回退以及 canary 域名支持。

## 功能

- 占用空间小（安装后约 40KB）
- 与 dnsmasq 无缝集成并支持回退
- LuCI Web UI 内置 40 多个解析器

**完整文档：**

[https://docs.mossdef.org/https-dns-proxy/](https://docs.mossdef.org/https-dns-proxy/)

基于 [@aarond10](https://github.com/aarond10) 的优秀项目 [https_dns_proxy](https://github.com/aarond10/https_dns_proxy)
