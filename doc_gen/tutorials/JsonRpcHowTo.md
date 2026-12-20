# 使用 JSON-RPC API

LuCI 通过 [JSON-RPC](https://en.wikipedia.org/wiki/JSON-RPC) API 向外部应用提供部分库。
本教程介绍如何使用它，并提供可用函数的信息。

另请参见
* 维基 [rpcd](https://openwrt.org/docs/techref/rpcd)
* 维基 [ubus](https://openwrt.org/docs/techref/ubus)

## 基础
该 API 默认已安装。

LuCI 自带一个高效的 JSON 编解码器，以及一个实现了 JSON-RPC 1.0 和 2.0（部分）规范的 JSON-RPC 服务器。
LuCI JSON-RPC 服务器提供多个相互独立的 API。
因此，你**必须为每个导出的库使用不同的 URL**。
假设你的 LuCI 安装可以通过 `/cgi-bin/luci` 访问，那么任何导出的库都可以通过 `/cgi-bin/luci/rpc/LIBRARY` 访问。


## 认证
大多数导出的库都需要有效的身份认证才能调用。
如果你收到 `HTTP 403 Forbidden` 状态码，可能是缺少有效的身份认证令牌。
要获取这样的令牌，你需要调用 RPC 库 `auth` 的 `login` 方法。
按照上面的示例，该登录函数将位于 `/cgi-bin/luci/rpc/auth`。
该函数接受 2 个参数：`username` 和 `password`（主机系统上有效用户账户的用户名和密码），并返回一个身份认证令牌。

示例：
```sh
curl http://<hostname>/cgi-bin/luci/rpc/auth --data '
{
  "id": 1,
  "method": "login",
  "params": [
    "youruser",
    "somepassword"
  ]
}'
```

响应：
```json
{"id":1,"result":"65e60c5a93b2f2c05e61681bf5e94b49","error":null}
```

如果要调用任何需要身份认证令牌的导出库，你必须将其作为 URL 参数 `auth` 附加到 RPC 服务器 URL 后面。
例如，不应调用 `/cgi-bin/luci/rpc/LIBRARY`，而应调用 `/cgi-bin/luci/rpc/LIBRARY?auth=TOKEN`。

如果你的 JSON-RPC 客户端支持 Cookie（大多数浏览器都支持），你也会通过会话 Cookie 收到身份认证令牌，因此可能不需要将其附加到 RPC 服务器 URL 中。


## 导出的库
### uci
UCI 库 `/rpc/uci` 提供与统一配置接口（Universal Configuration Interface）交互的功能。

**导出的函数：**

参见 [LuCI API](LuCI.uci.html)

示例：
```sh
curl http://<hostname>/cgi-bin/luci/rpc/uci?auth=yourtoken --data '
{
  "method": "get_all",
  "params": [ "network" ]
}'
```

### fs
文件系统库 `/rpc/fs` 提供与主机上的文件系统交互的功能。

**导出的函数：**

参见 [fs API](LuCI.fs.html)


**注意：** 所有函数都按原样导出，但 `readfile` 会将其返回值编码为 [Base64](https://en.wikipedia.org/wiki/Base64)，而 `writefile` 仅接受 Base64 编码的数据作为第二个参数。
