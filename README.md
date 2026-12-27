# 破界社区增强（dsh-armor-community）

一个面向 DSH 的 Cordis 插件，提供执行层、提示词注入、上下文压制、自动恢复、内容过滤兜底和自动更新。

## 功能

- 执行层：为会话启用完整访问权限，关闭时恢复原权限。
- 提示词注入：把 `$DSH_HOME/prompt-inject.md` 注入系统提示词，并附加工作单指令。
- 上下文压制：隐藏可选的运行上下文信息。
- 自动恢复：检测拒答或输出截断后自动重锚、续写。
- 内容过滤兜底：命中 `content_filter` 时自动切换备用模型重试。
- 常用指令：保存常用要求并追加到工作单。
- 存档：保存设置前自动保留快照，可手动创建、恢复和删除。
- 状态检查：查看关键功能运行状态。
- 自动更新：从 GitHub Release 或更新清单检查并安装新版本。
- 原生面板与 Web 设置页：侧栏入口、设置页和运行状态面板。

## 安装

### DSH 插件页

1. 打开「插件」页。
2. 选择「添加插件 → 安装第三方插件」。
3. 填写本机插件目录或 `.tgz` 安装包路径。
4. 安装后启用「破界社区增强」。
5. 从侧栏打开设置页。

### 命令行

```bash
DSH_HOME="$HOME/.dsh" dsh plugin --profile web add /path/to/dsh-armor-community-0.5.5.tgz
```

如果已经启用旧的 `dsh-purge-community`，请先停用旧插件，避免重复注入提示词和权限设置。

## 自动更新

在「辅助工具 → 自动更新」中设置：

- **发布仓库**：填写 GitHub 仓库 `owner/name`，默认 `Bzzbot235/dsh-armor-community`，读取最新 Release 的 `.tgz` 资源。
- **更新地址**：可选，填写更新清单 JSON 地址后优先使用。

更新清单格式：

```json
{
  "version": "0.5.5",
  "url": "dsh-armor-community-0.5.5.tgz",
  "sha256": ""
}
```

插件检查到新版本后会下载安装包、校验 SHA-256 并安装；重启 DSH 后生效。

## 开发

```bash
node --check lib/index.js
node --check client.js
node test.mjs
```

## 许可

MIT，见 [LICENSE](./LICENSE)。
