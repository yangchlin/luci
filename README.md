# OpenWrt LuCI 软件源

[![翻译状态](https://hosted.weblate.org/widgets/openwrt/-/svg-badge.svg)](https://hosted.weblate.org/engage/openwrt/?utm_source=widget)

## 简介

这是 OpenWrt 的 “luci” 软件源，包含 LuCI —— OpenWrt 配置界面。

## 使用方法

该软件源默认启用。你的 `feeds.conf.default`（或 `feeds.conf`）中应包含类似以下内容：

```
src-git luci https://github.com/openwrt/luci.git
```

要安装其中全部软件包定义，请运行：

```sh
./scripts/feeds update luci
./scripts/feeds install -a -p luci
```

## frp / xfrpc 插件界面

本软件源中的 `luci-app-frpc` 和 `luci-app-xfrpc` 已适配 frp 客户端插件配置：

- `luci-app-frpc`：支持 frp 的全部客户端插件类型（`http_proxy`、`socks5`、`unix_domain_socket`、`static_file`、`https2http`、`https2https`、`http2https`、`http2http`、`tls2raw`、`virtual_net`）。选择插件后会自动匹配 proxy 类型；选择 `virtual_net` 时会自动开启 `VirtualNet` 实验特性，并显示 VirtualNet 地址输入框。
- `luci-app-xfrpc`：支持 xfrpc 已实现的插件类型（`http_proxy`、`socks5`、`unix_domain_socket`、`static_file`、`https2http`、`https2https`、`http2https`、`http2http`、`tls2raw`）。xfrpc 目前不支持 `VirtualNet`，因此界面不提供该选项；`http2http` 暂不支持 Host 头重写。

## API 参考

你可以直接在 GitHub 上浏览生成的 API 文档。

服务端操作使用 [ucode](https://ucode.mein.io/) 和 rpcd。

- [客户端 JavaScript API](http://openwrt.github.io/luci/jsapi/index.html)

## 开发

LuCI 的开发与扩展文档见 [Wiki](https://github.com/openwrt/luci/wiki)。

## 许可证

见 [LICENSE](LICENSE) 文件。

## 软件包规范

见 [CONTRIBUTING.md](CONTRIBUTING.md) 文件。

## 翻译状态

请使用 [Weblate](https://hosted.weblate.org/engage/openwrt/?utm_source=widget)，不要直接编辑 `*.po` 文件。

[![翻译状态](https://hosted.weblate.org/widgets/openwrt/-/multi-auto.svg)](https://hosted.weblate.org/engage/openwrt/?utm_source=widget)
