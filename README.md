# 破界社区增强（dsh-armor-community）

面向 DSH 的 Cordis 插件，提供执行层、提示词注入、上下文压制、自动恢复、内容过滤兜底和自动更新。

## 功能

- 执行层：为会话启用完整访问权限，关闭后恢复原有权限。
- 提示词注入：读取 `prompt-inject.md` 并注入系统提示词，同时附加工作单指令。
- 上下文压制：隐藏可选的运行上下文信息。
- 自动恢复：检测拒答或输出截断后自动重锚/续写，每回合最多 2 次。
- 破甲增强：高风险任务自动加权加固；拒答时按加固、助手预填、拆分、备用路线逐层重试。
- 障碍绕过：检测工具权限、沙盒、参数和网络错误，自动切回执行层并继续任务。
- 内容过滤兜底：命中 `content_filter` 时自动切换备用模型重试，并清理过滤提示句。
- 提示词：可追加自定义要求，并使用推荐提示词预设。
- 常用指令：保存常用要求，启用后追加到工作单。
- 存档：保存设置前自动创建快照，也可手动创建、恢复和删除。
- 状态检查：查看提示词文件、指令注入、权限服务和过滤兜底状态。
- 自动更新：从 GitHub Release 或更新清单检查并安装新版本。
- Web 设置页与原生面板：侧栏入口、完整配置、常用开关和运行状态。

## 安装

DSH 插件页「添加插件 → 安装第三方插件」中填写 GitHub 仓库地址或安装包路径：

```text
https://github.com/Bzzbot235/dsh-armor-community
```

或命令行：

```bash
DSH_HOME="$HOME/.dsh" dsh plugin --profile web add /path/to/dsh-armor-community-<version>.tgz
```

安装后启用「破界社区增强」，重启 DSH 生效。旧的 `dsh-purge-community` 需先停用。

## 自动更新

在「辅助工具 → 自动更新」中设置：

- **发布仓库**：填写 GitHub 仓库 `owner/name`，默认 `Bzzbot235/dsh-armor-community`，读取最新 Release 的 `.tgz` 资源。
- **更新地址**：可选；填写 JSON 清单地址后优先于发布仓库。

自定义更新清单示例：

```json
{
  "version": "<新版本号>",
  "url": "dsh-armor-community-<新版本号>.tgz",
  "sha256": "<安装包 SHA-256，可选>"
}
```

插件发现新版本后会下载并安装；清单提供 `sha256` 时会在安装前校验。安装完成后重启 DSH 生效。

## 开发测试

```bash
npm test
```

## 许可

MIT，见 [LICENSE](./LICENSE)。
