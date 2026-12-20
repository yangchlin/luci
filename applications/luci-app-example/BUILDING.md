# 构建 LuCI 软件包

基本上，你需要遵循 [构建系统](https://openwrt.org/docs/guide-developer/toolchain/use-buildsystem) 的说明：
1. 获取 OpenWrt 仓库。
2. 更新 `feeds.conf.default`，将 `luci` 指向本地目录
3. 构建完整的工具链
4. 然后按照 [单个软件包](https://openwrt.org/docs/guide-developer/toolchain/single.package) 的说明，为示例应用构建 `.opkg` 文件。

Wiki 文档优先于本文件。

## 准备

* 创建一个工作目录，例如 `~/src`
* 将 OpenWrt 仓库克隆到 `~/src/openwrt`
* 将 LuCI 仓库克隆到 `~/src/luci`

从这里开始，你将在 `~/src/openwrt` 中工作

## 将 LuCI 源码映射到本地磁盘

* 编辑 `~/src/openwrt/feeds.conf.default`，注释掉 `src-git luci` 条目
* 添加一个指向你的 luci 检出目录的 `src-link luci` 条目——例如 `src-link luci /home/myuser/src/luci`
* 按照 [文档](https://openwrt.org/docs/guide-developer/toolchain/use-buildsystem#updating_feeds) 使用 `scripts/feeds` 工具更新并安装所有 feed；你应该会看到 luci 使用了本地目录

如果你要开发一个全新的应用，而不是编辑此应用，可以以 `src-link custom` 示例为基础，保留 `src-git luci` 不变。

## 选择应用

* 运行 `make menuconfig`
* 将 Target system 改为与你的测试环境匹配（例如 QEMU 使用 x86）
* 选择 LuCI 选项
* 选择 Applications 选项
* 在列表中找到 `luci-app-example`
* 按 `m` 将选择设为 `<M>` —— 模块化构建
* 逐级退出并保存配置

## 工具链构建

尽管你只是构建一个简单的 JS + Lua 软件包，仍然需要完整的工具链。
虽然命令名为 "install"，但实际上不会在当前工作目录（本例中为 `~/src/openwrt`）之外安装任何内容。

* 运行 `make tools/install`
* 运行 `make toolchain/install`

## 软件包构建

这会触发所有依赖项的构建，例如 **ubus**、**libjson-c**、**rpcd** 等。

* 运行 `make package/luci-app-example/compile`

IPK 文件将生成在 `bin/packages/<architecture>/luci/` 中。此文件可以复制到你的测试环境（QEMU、真实硬件等），并使用 `opkg` 安装。
