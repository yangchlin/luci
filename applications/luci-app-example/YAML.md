# 在 Lua 中处理 YAML

你可能需要在 Lua 代码中处理 YAML 数据。

## root/usr/libexec/rpcd/luci.example
以下是你在 `usr/libexec/rpcd/luci.example` 文件中需要进行的修改。

首先，声明你需要 YAML 库：

```lua
-- 如果需要处理 YAML，请执行：opkg install lyaml
local lyaml = require "lyaml"
```

然后，声明一个处理 YAML 数据的函数，以及一个读取文件的辅助函数

```lua
local function readfile(path)
    local s = fs.readfile(path)
    return s and (s:gsub("^%s+", ""):gsub("%s+$", ""))
end

local function reading_from_yaml()
    -- 使用本地声明的 readfile() 函数读取随本软件包提供的示例 YAML 文件。
    local example_config = readfile("/etc/luci.example.yaml")

    -- 通过 lyaml 的 load() 方法将该字符串映射为 Lua 表
    local example_table = lyaml.load(example_config)

    -- 将表转换为 JSON
    local example_json = jsonc.stringify(example_table)

    -- 返回 JSON
    return example_json
end
```

在 `methods` 表中声明该方法

```lua
    -- 将 AGH YAML 配置转换为 JSON，供 LuCI 应用使用。
    get_yaml_file_sample = {
        -- 特殊的 'call' 键指向要执行的函数定义。
        call = function()

            local r = {}
            r.result = reading_from_yaml()
            -- 'call' 处理程序会引用 '.code'，如果未找到则使用默认值。
            r.code = 0
            -- 返回表对象；call 处理程序将访问该表的属性。
            return r
        end
    },
```

## htdocs/luci-static/resources/view/example/rpc.js

以下是你在 `rpc.js` 文件中需要的修改。

声明 RPC 调用

```js
const load_sample_yaml = rpc.declare({
    object: 'luci.example',
    method: 'get_yaml_file_sample'
});
```

将此声明添加到 `view.extend()` 调用中

```js
    render_sample_yaml: function(sample) {
        console.log('render_sample_yaml()');
        console.log(sample);

        if (sample.error) {
            return this.generic_failure(sample.error)
        }
        // 基本上是一个完全静态的表声明。
        var table = E('table', { 'class': 'table', 'id': 'sample-yaml' }, [
            E('tr', {}, [
                E('td', { 'class': 'td left', 'width': '33%' }, _("Top Level Int")),
                E('td', { 'class': 'td left' }, sample.top_level_int),
            ]),
            E('tr', {}, [
                E('td', { 'class': 'td left', 'width': '33%' }, _("Top Level String")),
                E('td', { 'class': 'td left' }, sample.top_level_string),
            ])
        ]);
        return table;
    },
```

在 `view.extend()` 中为 `load` 函数添加调用

```js
    load: function () {
        return Promise.all([
            load_sample_yaml(),
            load_sample1()
        ]);
    },
```

将此代码添加到 `view.extend()` 中的 `render` 函数

```js
                E('div', { 'class': 'cbi-section', 'id': 'cbi-sample-yaml' }, [
                    E('div', { 'class': 'left' }, [
                        E('h3', _('Sample YAML via RPC')),
                        E('div', {}), _("YAML transformed to JSON, table built explicitly"),
                        this.render_sample_yaml(sample_yaml),
                    ]),
                ]),
```

## root/usr/share/rpcd/acl.d/luci-app-example.json

允许访问新的 RPC API

```json
    "read": {
      "ubus": {
        "luci.example": [
          "get_yaml_file_sample",
          "get_sample1",
          "get_sample2"
        ]
      },
```

## root/etc/luci.example.yaml

设置示例 YAML 文件：将其放在开发树的 `root/etc` 中，或直接放在目标机器的 `/etc` 中，并命名为 `luci.example.yaml`，以符合 `reading_from_yaml` 函数的预期。

```yaml
top_level_string: example
top_level_int: 8080
top_level:
  list_elements:
  - foo
  - bar
```

就这些。别忘了同时更新 `Makefile` 的 `LUCI_DEPENDS` 部分，加入 `+lyaml`，以便打包系统知道你的代码需要 YAML 解析软件包。
