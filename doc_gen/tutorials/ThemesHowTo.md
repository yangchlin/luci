# 创建主题
**注意：** 你应该已经阅读过 [模块参考](./Modules.md)。

我们假设你要将新主题命名为 `mytheme`。
本教程中每次提到 `mytheme` 时，请将其替换为你的模块名。

## 创建结构
首先创建一个新的主题目录 `themes/luci-theme-mytheme`。

在主题目录中创建 `Makefile`，内容如下：
```Makefile
include $(TOPDIR)/rules.mk

LUCI_TITLE:=Title of mytheme

include ../../luci.mk
# 调用 BuildPackage —— OpenWrt buildroot 签名
```

在主题目录中创建以下目录结构。
* htdocs
  * luci-static
    * `mytheme`
    * resources
* root
  * etc
    * uci-defaults
* ucode
  * template
    * themes
      * `mytheme`


## 设计
在 `ucode/template/themes/mytheme` 下创建两个 LuCI ucode 模板，分别命名为 `header.ut` 和 `footer.ut`。
`header.ut` 将在每个渲染页面的开头被包含，`footer.ut` 则在结尾被包含。
因此，你的 `header.ut` 可能包含 DOCTYPE 声明、头部、页面菜单和布局，而 `footer.ut` 将关闭所有仍未闭合的标签，并可能添加页脚栏。
不过这只是你的选择：你是设计者 ;-)。

只需确保你的 `header.ut` 以下面几行开头：
```
{%
  import { getuid, getspnam } from 'luci.core';

  const boardinfo = ubus.call('system', 'board');

  http.prepare_content('text/html; charset=UTF-8');
-%}
```

这可以确保内容以正确的内容类型发送给客户端。
当然，你可以根据需求调整 `text/html`。


将任何样式表、JavaScript、图片等放入 `htdocs/luci-static/mytheme`。
在头部和尾部模板中将该目录引用为：`{{ media }}`。
这意味着对于图标 `htdocs/luci-static/mytheme/logo.svg`，你应该写：

```html
<link rel="icon" href="{{ media }}/logo.svg" sizes="any">
```

## 使主题可选
完成工作后，最后还有两个步骤。
要使主题具备 OpenWrt 兼容性并能在设置页面中选择，请创建一个文件 `root/etc/uci-defaults/luci-theme-mytheme`，内容如下：

```sh
#!/bin/sh
uci batch <<-EOF
	set luci.themes.MyTheme=/luci-static/mytheme
  set luci.main.mediaurlbase=/luci-static/mytheme
	commit luci
EOF
exit 0
```

另一个文件 `ipkg/postinst` 内容如下：
```sh
#!/bin/sh
[ -n "${IPKG_INSTROOT}" ] || {
	( . /etc/uci-defaults/luci-theme-mytheme ) && rm -f /etc/uci-defaults/luci-theme-mytheme
}
```

这会在主题安装时将其正确注册到 LuCI。

就这些。如果你愿意，现在可以把主题发送给 LuCI 开发者，以便将其纳入开发仓库。
