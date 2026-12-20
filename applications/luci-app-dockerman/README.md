# Dockerman JS

## 注意

在 dockerd _v27_ 之后，docker 将 **移除** 监听以下形式套接字的能力：

`xxx://x.x.x.x:2375` 或 `xxx://x.x.x.x:2376`（或 `xxx://[2001:db8::1]:2375`）

除非你在启动守护进程时使用各种 `--tls*` 标志。也就是说，dockerd 将 *拒绝* 启动，除非将其配置为使用 TLS。参见：
[这里](https://docs.docker.com/engine/security/#docker-daemon-attack-surface)
[这里](https://docs.docker.com/engine/deprecated/#unauthenticated-tcp-connections)
以及 [这里](https://docs.docker.com/engine/security/protect-access/)。

ucode 目前尚不支持 TLS，因此如果你想让 dockerd 监听某个端口，有几种选择。

在 luci 仓库中提交的关于连接设置的问题将不会得到回复。
请自行解决。

此实现包含三种连接 API 的方法。


# API 可用性


|                  | rpcd/CGI | (代理+)JS API | 控制器 |
|------------------|----------|----------------|------------|
| API              |    ✅    |        ✅      |      ✅    |
| 文件流            |    ❌    |        ✅      |      ✅    |
| 控制台启动        |    ✅    |        ❌      |      ❌    |
| WS 控制台         |    ❌    |        ✅      |      ❌    |
| 流式端点          |    ❌    |        ✅      |      ✅    |

* 流式端点（Stream endpoints）是持续传输数据的 docker API 路径，例如日志。

Dockerman 结合使用 rpcd 和 ucode 控制器，因此可以使用 API、通过 ttyd 使用控制台以及文件流操作。dockerd 默认配置为使用 `unix:///var/run/docker.sock`，这样是安全的。


可以将 dockerd 配置为监听例如：

`['unix:///var/run/docker.sock', 'tcp://0.0.0.0:2375']`

前提是你已配置反向代理，并且希望开放 JS API。

## 反向代理

使用 nginx 或 Caddy 将连接代理到使用 `--tls*` 标志配置的 dockerd，或者直接与 `unix:///var/run/docker.sock` 通信，并为浏览器客户端添加必要的 `Access-Control-Allow-Origin: ...` 头。你甚至可能可以运行一个执行此操作的 docker 容器。如果你不想设置代理，请使用 [浏览器插件](#浏览器插件)。

https://github.com/lucaslorentz/caddy-docker-proxy
https://github.com/Tecnativa/docker-socket-proxy

## LuCI

包含一个 ucode rpc API 接口，用于与 docker 套接字通信，因此所有 API 调用都通过 rpcd 发送，并在前端中显示为 POST 调用，例如：

http://192.168.1.1/cgi-bin/luci


所有对 docker API 的调用都使用你的会话登录进行身份验证。

### 控制器

还包含一个基于 ucode 的控制器，用于更直接地将请求转发到 docker API 套接字，以避免 RPC 开销，并流式传输文件上传和下载。这些请求仍使用你的会话登录进行身份验证。访问控制器 API 的方法在菜单 JSON 文件中定义。控制器 API 接口只暴露了有限的一部分 API 方法。


## JS API

前端包含一个 JS API，用于连接 API 端点，并会检测 dockerd 的配置方式。如果 dockerd 配置了任意

`xxx://x.x.x.x:2375` 或 `xxx://x.x.x.x:2376`（或 `xxx://[2001:db8::1]:2375`）

前端将尝试使用 JS API 进行连接。通过代理或使用 [浏览器插件](#浏览器插件) 与 API 建立更直接的连接时，可以使用更多功能，例如使用 WebSocket 连接到容器终端。目前 LuCI 或 LuCI CGI 代理中不提供 WebSocket 连接。

CGI 的职责是解析请求、发送响应并断开连接。


## 浏览器插件

为了避免设置代理并尝试直接与 API 端点通信（无论是否使用 `-tls*` 选项配置），你可以使用一个插件。该插件会覆盖（缺失的）`Access-Control-Allow-Origin` CORS 头（dockerd 不会添加这些头）。
例如：

https://addons.mozilla.org/en-US/firefox/addon/cors-everywhere/

https://addons.mozilla.org/en-US/firefox/addon/access-control-allow-origin/

https://addons.mozilla.org/en-US/firefox/addon/cors-unblock/

https://addons.mozilla.org/en-US/firefox/addon/cross-domain-cors/


浏览器插件无法神奇地解决在 dockerd 上配置了 mTLS（基于双向 CA 证书认证）时的 TLS 问题。


# 架构

## 高层架构

### rpcd 和控制器

```
┌──────────────────────────────────────────────────────────────────┐
│                         OpenWrt/LuCI                             │
│                                                                  │
│  ┌─────────────────────┐                                         │
│  │   Browser / UI      │                                         │
│  │  containers.js      │                                         │
│  │  images.js          │                                         │
│  └──────────┬──────────┘                                         │
│             │                                                    │
│             │ 1. GET /admin/docker/container/inspect/id?x=y      │
│             V                                                    │
│  ┌──────────────────────────┐                                    │
│  │  LuCI Dispatcher         │                                    │
│  │  (dispatcher.uc)         │                                    │
│  │  - Parses URL path       │                                    │
│  │  - Looks up action       │                                    │
│  │  - Extracts query params │                                    │
│  └──────────┬───────────────┘                                    │
│             │                                                    │
│             │ 2. Call controller function(env)                   │
│             V                                                    │
│  ┌──────────────────────────┐                                    │
│  │  HTTP Controller         │                                    │
│  │  (docker.uc)             │                                    │
│  │  - container_inspect(env)│                                    │
│  │  - Gets params from env  │                                    │
│  │  - Creates socket        │                                    │
│  └──────────┬───────────────┘                                    │
│             │                                                    │
│             │ 3. Connect to Docker socket                        │
│             V                                                    │
│  ┌──────────────────────────┐                                    │
│  │  Docker Socket           │                                    │
│  │  /var/run/docker.sock    │                                    │
│  │  (AF_UNIX socket)        │                                    │
│  └──────────┬───────────────┘                                    │
│             │                                                    │
│             │ 4. HTTP GET /v1.47/containers/{id}/json            │
│             V                                                    │
│  ┌──────────────────────────┐                                    │
│  │  Docker Daemon 200 OK    │                                    │
│  │  - Creates JSON blob     │                                    │
│  │  - Streams binary data   │                                    │
│  └──────────┬───────────────┘                                    │
│             │                                                    │
│             │ 5. data chunks (32KB blocks)                       │
│             V                                                    │
│  ┌──────────────────────────┐                                    │
│  │  UHTTPd Web Server       │                                    │
│  │  - Receives chunks       │                                    │
│  │  - Writes to HTTP socket │                                    │
│  │  (no buffering)          │                                    │
│  └──────────┬───────────────┘                                    │
│             │                                                    │
│             │ 6. HTTP 200 + data stream                          │
│             V                                                    │
│  ┌──────────────────────────┐                                    │
│  │   Browser                │                                    │
│  │  - Receives data stream  │                                    │
│  │  - Processes response    │                                    │
│  │  - Displays result       │                                    │
│  └──────────────────────────┘                                    │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
```

## 请求/响应流程

### 容器导出流程

```
Browser               Ucode Controller     Docker
  │                      │                 │
  ├─ GET /admin/docker   │                 │
  │   /container/export  │                 │
  │   /{id}?abc123 ─────>│                 │
  │                      ├─ Get param 'id' │
  │                      │ from env.http   │
  │                      │                 │
  │                      ├─ Create socket  │
  │                      │                 │
  │                      ├─ Connect to     │
  │                      │ /var/run/       │
  │                      │ docker.sock ────>
  │                      │                 │
  │                      │ <─ HTTP 200 OK  │
  │                      │                 │
  │                      │ <─ tar chunk 1  │
  │                      │ <─ tar chunk 2  │
  │ <─ HTTP 200 OK ──────│ <─ tar chunk 3  │
  │ <─ tar chunk 1 ──────│ <─ ...          │
  │ <─ tar chunk 2 ──────│ <─ EOF          │
  │ <─ ...               │                 │
  │                      │                 │
  ├─ Done                │                 │
  │                      ├─ Close socket   │
  │                      │                 │
```


## 套接字连接细节

```
┌──────────────────────────────────────┐
│     UHTTPd (Web Server)              │
│  [Controller Process]                │
└─────────────┬────────────────────────┘
              │
              │ AF_UNIX socket
              │ (named pipe)
              V
┌──────────────────────────────────────┐
│     Docker Daemon                    │
│  /var/run/docker.sock                │
└─────────────┬────────────────────────┘
              │
              │ HTTP Protocol
              │ (over socket)
              V
      Docker API Engine
      - Creates export tar
      - Sends as chunked stream
```
