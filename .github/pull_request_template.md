<!--

感谢你为 luci 仓库做出贡献。

在创建 PR 之前，请先阅读以下内容。

请阅读 https://github.com/immortalwrt/luci/blob/master/CONTRIBUTING.md
如果你是第一次向本仓库贡献，尤其建议阅读。

禁止：
- 从你的 *main* 分支提交 PR —— 请使用独立分支
- 向 PR 添加合并提交：请在本地 rebase 后强制推送

必须：
- 在受影响的 Makefile 中递增 PKG_VERSION
- 如果该 PR 依赖其他 PR（例如 immortalwrt/immortalwrt），请先设为草稿
- 每个提交的主题行都以 '<package name>: title' 开头
- 每个提交都包含有效的 `Signed-off-by: `（S.O.B.），并附带可达的邮箱
	* 忘了？`git commit --amend ; git push -f`
	* 提示：使用 `git commit --signoff`

可以：
- 你的 S.O.B. *可以* 是昵称
- 删除下面不适用且标记为 *可选* 的条目
- 如果提交是日常维护或杂务，可以省略 `<package name>: title` 的首行主题

-->

- [ ] 本 PR 不是来自我的 *main* 或 *master* 分支 :poop:，而是来自 *独立* 分支 :white_check_mark:
- [ ] 每个提交都有有效的 :black_nib: `Signed-off-by: <my@email.address>` 行（通过 `git commit --signoff`）
- [ ] 每个提交和 PR 标题都有有效的 :memo: `<package name>: title` 首行主题（适用于软件包）
- [ ] 已递增 Makefile 中的 :up: 任意 `PKG_VERSION`
- [ ] 测试环境：（架构、OpenWrt 版本、浏览器） :white_check_mark:
- [ ] （首选）提及：@ 原代码作者以获取反馈
- [ ] （首选）改动截图或 mp4：
- [ ] （可选）关闭：例如 openwrt/luci#issue-number
- [ ] （可选）依赖：例如姊妹仓库中的 openwrt/packages#pr-number
- [ ] 描述：（描述本 PR 提出的改动）
