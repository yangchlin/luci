# 编写 LuCI 模块

## 分类

LuCI 模块分为几个分类目录，分别是：
* applications - 单个应用或其他模块的插件
* i18n - 翻译文件
* libs - LuCI 的库
* modules - LuCI 自身的主模块
* protocols - 网络相关的插件
* themes - 前端主题

每个模块都放入其对应分类目录的子目录中。

## 模块目录
模块目录的内容如下：

### Makefile
这是模块的 Makefile。如果模块只包含 JS 源代码或资源，那么下面的 Makefile 就足够了。

```Makefile
include $(TOPDIR)/rules.mk

LUCI_TITLE:=Title of my example applications
LUCI_DEPENDS:=+some-package +libsome-library +luci-app-anotherthing

include ../../luci.mk

# 调用 BuildPackage —— OpenWrt buildroot 签名
```

如果你的模块包含 C(++) 代码，你应该包含一个 `src/` 子目录，其中含有另一个支持 `clean`、`compile` 和 `install` 目标的 Makefile。
`install` 目标应相对于预定义的 `$(DESTDIR)` 变量部署文件，例如

```sh
mkdir -p $(DESTDIR)/usr/bin; cp myexecutable $(DESTDIR)/usr/bin/myexecutable
```

### src
`src` 目录用于存放 C 源代码。

### htdocs
`htdocs` 下的所有文件都会被复制到目标 Web 服务器的文档根目录。

### root
`root` 下的所有目录和文件都会按原样复制到安装目标。

### dist
`dist` 保留给构建系统，用于创建一个可用的安装树，以表示目标机器上的文件系统。
**不要**在此放置任何文件，因为它们会被删除。

### ipkg
`ipkg` 包含 IPKG 软件包控制文件，例如 `preinst`、`posinst`、`prerm`、`postrm`、`conffiles`。
详情请参见 IPKG 文档。


## 集成到 OpenWrt 软件源
如果你想将模块添加到 LuCI OpenWrt 软件源，必须向 `contrib/package/luci/Makefile` 添加几个部分。

对于 Web UI 应用，具体如下：

软件包描述：
```Makefile
define Package/luci-app-YOURMODULE
  $(call Package/luci/webtemplate)
  DEPENDS+=+some-package +some-other-package
  TITLE:=SHORT DESCRIPTION OF YOURMODULE
endef
```

软件包安装目标：
```Makefile
define Package/luci-app-YOURMODULE/install
  $(call Package/luci/install/template,$(1),applications/YOURMODULE)
endef
```

模块构建指令：
```Makefile
ifneq ($(CONFIG_PACKAGE_luci-app-YOURMODULE),)
  PKG_SELECTED_MODULES+=applications/YOURMODULE
endif
```

构建软件包调用：
```Makefile
$(eval $(call BuildPackage,luci-app-YOURMODULE))
```
