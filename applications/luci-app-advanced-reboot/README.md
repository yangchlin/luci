# luci-app-advanced-reboot

`luci-app-advanced-reboot` 是一个 OpenWrt 的 LuCI（Web 界面）应用，可让你方便地从 Web 界面将路由器重启到备用固件分区（适用于双分区设备），或执行其他高级重启操作。

## 功能

- 检测支持的双分区设备。
- 显示当前固件和备用固件的详细信息。
- 无需使用 SSH 即可重启到备用分区。
- 支持在 OpenWrt 与厂商固件之间切换（如果存在）。

## 安装

你可以从 OpenWrt 官方软件包仓库或 Melmac OpenWrt 仓库安装此软件包：

```sh
opkg update
opkg install luci-app-advanced-reboot
```

## 文档

完整文档位于：
[https://docs.mossdef.org/luci-app-advanced-reboot/](https://docs.mossdef.org/luci-app-advanced-reboot/)

## 许可证

本项目采用 GNU General Public License v3.0 (GPL-3.0) 许可证。
