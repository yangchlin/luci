# 基于 JavaScript 的 LuCI 示例应用

此应用旨在作为使用现代 JavaScript 客户端渲染方式开发新 LuCI 应用的起点。
以前 LuCI 使用 Lua 服务端渲染方式，该方式现已弃用。

## 安装

在所有情况下，安装新软件包后，你都需要先退出 Web 界面再重新登录，以强制刷新缓存。

### 从 git 安装

要将 luci-app-example 安装到你的 OpenWrt 实例（假设你的 OpenWrt 实例地址为 192.168.1.1）：

```sh
scp -r root/* root@192.168.1.1:/
scp -r htdocs/* root@192.168.1.1:/www/
# 执行 UCI defaults 脚本以创建 /etc/config/example
ssh root@192.168.1.1 "sh /etc/uci-defaults/80_example"
```

### 从软件包安装

在你的 OpenWrt 安装环境（可以是真实路由器/设备，也可以是 QEMU 虚拟机之类）中安装此应用。

`opkg install luci-app-example`

访问安装了该软件包的设备/虚拟机的 Web UI。
登录 OpenWrt 后，导航菜单中应该会出现 **Example**。

## 应用结构

关于如何组织 LuCI 应用的详细信息，请参见 `structure.md`。

## 代码格式

LuCI JavaScript 代码应使用制表符缩进。
`js-beautify/jsbeautifier` 可以帮助完成此操作。
此应用中的示例使用以下命令格式化：

    js-beautify -t -a -j -w 110 -r <filename>


## 编辑代码

你可以直接在设备/虚拟机上编辑，也可以使用 sshfs 之类的工具从开发机远程访问。

默认情况下，构建过程会压缩代码，因此直接编辑并不容易。
你可以修改构建过程，或者直接从 git 仓库复制文件内容并替换磁盘上的内容。

JavaScript 代码位于设备/虚拟机上的 `/www/luci-static/resources/view/example/`。

### [form.js](./htdocs/luci-static/resources/view/example/form.js)

这是一个使用 **form.Map** 方式提供表单以修改配置的 JS 视图。
它依赖 UCI 访问权限，相关 ACL 声明位于 `root/usr/share/rpcd/acl.d/luci-app-example.json`。

声明为 `luci-app-example > read > uci` 和 `luci-app-example > write > uci`。
请注意，对于这两种权限，节点名 "example" 作为列表参数提供给接口类型（**uci**）；它对应 `/etc/config/example`。

由于 form.Map 和 form.JSONMap 会创建 Promise，因此不能将它们嵌入由 `E()` 构建的结构中。

### [htmlview.js](./htdocs/luci-static/resources/view/example/htmlview.js)

这是一个只读视图，使用 `E()` 创建 DOM 节点。

数据通过 `load()` 中定义的函数获取——这些加载以 **Promise** 方式进行，Promise 结果存储在一个数组中。
多个 load 函数的结果都可在该数组中获取，并可通过传递给 `render()` 函数的单个参数访问。

此代码依赖与 form.js 相同的 ACL 授权。

`E()` 的签名是 `E(node_type, {node attributes}, [child nodes])`。

### [rpc.js](./htdocs/luci-static/resources/view/example/rpc.js)

RPC JS 页面是只读的，演示了如何使用 RPC 调用获取数据。
它还演示了如何使用 JSONMap 表单对象将配置映射到表单，但为了展示目的将表单设为只读。

配置存储在 `/etc/config/example` 中。
该文件必须存在，并由 `/root/etc/uci-defaults/80_example` 中的 UCI defaults 脚本在设备启动时创建。
[开发者指南](https://openwrt.org/docs/guide-developer/uci-defaults) 中有关于 UCI defaults 的更多详细信息。

RPCd 脚本存储在 `/usr/libexec/rpcd/luci.example`，可以通过 ubus 调用。

它依赖 RPC 访问权限，相关 ACL 声明位于 `root/usr/share/rpcd/acl.d/luci-app-example.json`。

声明为 `luci-app-example > read > ubus > luci.example`；此键下的名称列表就是可以调用的 API 列表。

## ACL

ACL 对整个 Web UI 是全局的——在名为 `acl.d/luci-app-example` 的文件中声明 **luci-app-example** 只是一种命名约定。
没有任何机制强制只有 **luci-app-example** 中的代码才能修改 `/etc/config/example`。
一旦 ACL 被定义为允许对某个 UCI 节点进行读写，任何从 Web UI 运行的代码都可以修改该节点。

## YAML

你可能需要处理 YAML 数据。有关如何集成 YAML 读取支持的详细信息，请参见 [YAML.md](YAML.md)。

## 翻译

对于真实应用（或你希望提交上游的对此示例的修改），翻译应保持最新。

要重建翻译文件，请在仓库根目录执行 `./build/i18n-scan.pl applications/luci-app-example > applications/luci-app-example/po/templates/example.pot`

如果扫描命令因无法打开/找到 `msguniq` 而失败，请为你的操作系统安装 GNU `gettext` 软件包。
