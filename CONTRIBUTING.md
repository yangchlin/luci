# 贡献指南

## 翻译

请使用 [Weblate](https://hosted.weblate.org/engage/openwrt/?utm_source=widget) 而不是直接编辑 `*.po` 文件。

## 补丁和 Pull Request

如果你想为 LuCI 贡献改动，请通过 git send-email 发送补丁，或针对 openwrt/luci 仓库提交 “pull request”。

无论你发送补丁还是提交 pull request，请尽量遵循以下规则：

* 使用带有组件名前缀的、有意义的主题
    （例如：“luci-mod-admin-full: fix wifi channel selection on multiple STA networks”）
* 简要说明所做的改动，并在适用时说明改动背后的理由
* 每个提交的提交信息应包含 Signed-off-by 行
    （参见 <https://openwrt.org/submitting-patches#sign_your_work>）

如果你希望通过邮件发送补丁，请使用 [OpenWrt 开发邮件列表](https://lists.openwrt.org/mailman/listinfo/openwrt-devel)，不过更推荐向 [GitHub 上的 luci 仓库](https://github.com/openwrt/luci/pulls) 提交补丁。

如果通过 OpenWrt 邮件列表发送，请在主题行中包含 `[luci]` 标签。
关于补丁提交的通用信息，请遵循 [OpenWrt 补丁提交指南](https://openwrt.org/submitting-patches)。

## 关于 Pull Request 的建议

Pull request 是向 GitHub 上的 git 仓库贡献改动最简单的方式。它们是首选的贡献方式，因为它们提供了很好的评论和修改建议改动的途径。

* 你需要先在本地对 GitHub 仓库进行 “fork”。
* 为你的改动使用一个 “feature branch”（功能分支）。这样可以把你 pull request 中的改动与其他改动隔离开来，也便于编辑/修改 pull request 中的提交。以下以 `feature_x` 为例说明工作流程：
  - 将本地 git fork 更新到最新（通常是 master 的最新提交）
  - 使用 `git checkout -b feature_x` 创建功能分支
  - 在本地编辑改动并提交
  - 使用 `git push -u origin feature_x` 推送到你的 GitHub fork。这会在你的 GitHub fork 上创建 `feature_x` 分支，并将其设置为当前分支的远程分支
  - 现在访问 GitHub，你应该会看到创建 pull request 的提示

* 如果之后需要向 pull request 添加新的提交，只需在本地分支提交改动，然后使用 `git push` 即可自动更新 pull request。

* 如果需要修改现有 pull request 中的内容（例如在提交信息中补上缺失的 signed-off-by 行），可以使用 `git push -f` 覆盖原有提交。使用功能分支时，这既简单又安全。示例工作流程：
  - 使用 `git checkout feature_x` 切换到功能分支
  - 在本地编辑改动并提交。如果只是修改最后一次提交的提交信息，可以使用 `git commit --amend`
  - 如果添加了多个新提交或做了其他需要整理的操作，可以使用 `git rebase -i HEAD~X`（X = 要编辑的提交数量）来压缩（squash）部分提交
  - 使用 `git push -f` 将修改后的提交推送到 GitHub，用新提交覆盖 “feature_x” 分支中的原有提交。pull request 会自动更新

## 如果你有提交权限

* 不要使用 `git push --force`。
* 如果不确定，或想向其他开发者提出改动建议，请使用 Pull Request。

## 获取提交权限

* 提交权限会授予负责任的贡献者，这些贡献者曾向本仓库或整个 OpenWrt 提交过有用的 pull request 和/或提供过反馈或补丁。请在下一个 pull request 或工单中附上你的提交权限申请。

## 发布分支

* 名为 `openwrt-xx.yy`（例如 `openwrt-18.06`）的分支是发布分支。
* 这些分支与对应的 OpenWrt 发布版本一起构建，并在发布稳定化阶段创建。
* 请仅向这些分支 cherry-pick 或提交安全修复和错误修复。
* 不要在这些分支中添加新软件包，也不要进行软件包的大版本升级。
* 如果不确定你的改动是否合适，请使用 pull request。
