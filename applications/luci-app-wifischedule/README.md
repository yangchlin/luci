# wifischedule

在 OpenWrt 路由器上按计划开启和关闭 WiFi

## 组件
* wifischedule：Shell 脚本，根据 UCI 中的配置创建 cron 任务，并使用 `/sbin/wifi` 和 `/usr/bin/iwinfo` 完成启用/禁用 WiFi 的其他逻辑。可以独立使用。
* luci-app-wifischedule：用于创建 UCI 配置并触发动作的 LuCI 前端。依赖于 wifischedule。


## 使用场景
你可以创建自定义事件来启用或禁用 WiFi。
以下是一些可能的使用场景：

1. 降低功耗，从而减少 CO2 排放。
2. 减少发出的电磁辐射。
3. 在 WiFi 可用时强制限定为营业时间。

关于第 1 点：请注意，为了最大程度地省电，需要卸载无线驱动模块。
在我的测试场景中，仅禁用 WiFi 可节省约 0.4 瓦，卸载模块还能再节省约 0.4 瓦。

关于第 2 点：想想卧室、儿童房等地方的无线路由器，你可能希望减少那里发出的辐射。

关于第 3 点：例如在公司，如果周末没人上班，为什么还要启用无线网络呢？
或者想想儿童房里的接入点，你希望孩子们晚上 10 点后睡觉，而不是刷 Facebook……

## 配置
你可以创建任意数量的计划事件。请注意，系统不会检查开始/停止时间是否重叠或是否合理。
如果开始时间和停止时间相同，则会在该时间点禁用 WiFi。

请注意，“卸载模块”（Unload Modules）功能目前被视为实验性功能。你可以在文本字段中手动添加/移除模块。
“自动确定模块”（Determine Modules Automatically）按钮会尝试尽可能准确地猜测驱动模块及其依赖项。
在卸载/加载模块时，会进行一定次数的重试（`module_load`）。

“即使有客户端关联也强制禁用 WiFi”（Force disabling wifi even if stations associated）选项如其名所示——启用后会直接关闭 WiFi。
未勾选时，它会每隔 `recheck_interval` 分钟检查是否仍有客户端关联。一旦客户端断开连接，就会禁用 WiFi。

请注意，参数 `module_load` 和 `recheck_interval` 只能通过 UCI 访问。

## UCI 配置 `wifi_schedule`
UCI 配置文件：`/etc/config/wifi_schedule`：

```
config global
        option logging '0'
        option enabled '0'
        option recheck_interval '10'
        option modules_retries '10'

config entry 'Businesshours'
        option enabled '0'
        option daysofweek 'Monday Tuesday Wednesday Thursday Friday'
        option starttime '06:00'
        option stoptime '22:00'
        option forcewifidown '0'

config entry 'Weekend'
        option enabled '0'
        option daysofweek 'Saturday Sunday'
        option starttime '00:00'
        option stoptime '00:00'
        option forcewifidown '1'
```

## 脚本：`wifi_schedule.sh`
这是实际执行工作的脚本。请修改 UCI 配置文件：`/etc/config/wifi_schedule`

然后按如下方式调用脚本，以创建所需的 cron 任务：

`wifi_schedule.sh cron`

所有命令：

```
wifi_schedule.sh cron|start|stop|forcestop|recheck|getmodules|savemodules|help

    cron: 创建 cron 任务条目。
    start: 启动 wifi。
    stop: 优雅地停止 wifi，即检查是否有客户端仍关联；如果有，则继续重试。
    forcestop: 立即停止 wifi。
    recheck: 重新检查现在是否可以禁用 wifi。
    getmodules: 返回无线驱动使用的模块列表
    savemodules: 将自动确定的模块列表保存到 UCI
    help: 显示此说明。
```
