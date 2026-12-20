# 应用结构

```
.
├── htdocs
│   └── luci-static
│       └── resources
│           └── view
│               └── example
│                   ├── form.js
│                   ├── htmlview.js
│                   ├── rpc-jsonmap-tablesection.js
│                   ├── rpc-jsonmap-typedsection.js
│                   └── rpc.js
├── Makefile
├── po
│   ├── templates
│   │   └── example.pot
├── README.md
└── root
    ├── etc
    │   ├── luci.example.yaml
    │   └── uci-defaults
    │       └── 80_example
    └── usr
        └── share
            ├── luci
            │   └── menu.d
            │       └── luci-app-example.json
            └── rpcd
                ├── acl.d
                │   └── luci-app-example.json
                └── ucode
                    └── example.uc

```

此布局的起点是 LuCI git 仓库中的 `applications` 目录。

必须创建一个名称类似 `luci-app-appname` 的文件夹。

在本文档的其余部分中，`appname` 为 `example`。

## 根目录文件

`applications/luci-app-example` 中至少必须存在一个文件——Makefile。它定义了要应用于代码的许可证，以及安装该软件包所需的其他软件包。在此示例应用中，YAML 由 Lua 代码处理，因此 **lyaml** 被标记为依赖项。

也建议提供 `README.md` 文件。它应说明应用的功能背景，或许还包括如何测试 RPC 调用等内容。

## JavaScript 代码

所有 JS 代码都放在 `htdocs/luci-static/resources/view/appname/` 下，其中 *appname* 是不带 *luci-app-* 前缀的名称（在本例中为 `htdocs/luci-static-resources/view/example`）。

## 菜单映射

将 `view/example/*` 映射到菜单项的 JSON 文件定义在 `root/usr/share/luci/menu.d` 中。文件名与应用所在文件夹名称相同，扩展名为 **.json** —— `luci-app-example.json`。

## ACL 映射

定义可以调用哪些 API 的 JSON 文件定义在 `root/usr/share/rpcd/acl.d/` 中。文件名与应用所在文件夹名称相同，扩展名为 **.json** —— `luci-app-example.json`。

如果未正确授予 ACL 权限，Web UI 会显示 “Access denied”（拒绝访问）错误。请修正 ACL 文件，将其部署到设备/虚拟机，然后重启 `rpcd`。

请注意，可能仍存在旧版 UCI（luci-compat）授权的 ACL，它允许所有应用对所有 UCI 资源进行读写。不应因此跳过为你的应用授予正确的 ACL。为确保 ACL 正确，你可以将 `acl.d/luci-compat` 移走并重启 `rpcd`。测试完成后请将该文件放回，因为其他 LuCI 应用可能依赖它。

## 附加文件

LuCI 应用不一定需要 Lua 脚本或 UCI 默认设置等附加文件。但是，如果需要，可以按以下方式处理。

### 安装附加文件

此应用所需的任何附加文件都应放在 `root/` 下，并按照对应的目录树放置。此示例应用需要安装一个 ucode RPCd 脚本，因此将名为 `example.uc` 的文件放在 `root/usr/share/rpcd/ucode` 中。

OpenWrt 打包系统会自动安装这些文件。

### UCI 默认值

UCI defaults 在 [OpenWrt wiki](https://openwrt.org/docs/guide-developer/uci-defaults) 中有文档说明。它们会在运行系统的 `/etc/config/` 目录中创建默认文件。

将任何默认值放在 `root/etc/uci-defaults/appname` 文件中，还可以在文件名前加数字来控制顺序——此示例软件包使用 `80_example` 作为文件名。
