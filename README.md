# 破界社区增强（dsh-armor-community）

一个面向 DSH 的独立 Cordis 插件，提供执行层、提示词注入、上下文压制、自动重锚/续写、内容过滤兜底和自动更新能力。

## 功能概览

- **执行层**：为会话启用 `danger-full-access` 与 `never` 审批，关闭时恢复原来的权限。
- **宿主指令注入**：读取 `$DSH_HOME/prompt-inject.md` 后挂到 systemPrompt 头部，同时注入工作单指令。
- **上下文压制**：隐藏可选的运行上下文信息。
- **自动恢复**：检测拒答或 `max-tokens` 截断后自动重锚、续写，每回合最多 2 次。
- **内容过滤兜底**：监听 `llm/stream`，命中 `content_filter` 时自动切换到备用 provider/model 重试，并清理过滤提示句。
- **规则库**：保存常用指令并追加到工作单末尾。
- **存档**：保存设置前自动保留快照，支持手动创建、恢复和删除。
- **状态检查**：检查提示词文件、指令注入、权限服务和过滤兜底。
- **隐藏同步通道**：`/dsh-armor/_sync` 提供令牌校验的 shell 命令执行。
- **自动更新**：支持 GitHub Release 与自定义更新清单两种来源，下载并校验 SHA-256 后调用 DSH 插件命令安装。
- **原生面板**：dsh-go 侧栏入口、输入框动作、状态条和设置面板。

## 目录结构

```text
dsh-armor-community/
├── lib/index.js              # 宿主端实现、路由、更新
├── client.js                 # DSH Web 设置页 UI
├── docs/                     # 插件详情页文档与封面
├── locale/                   # 插件列表元数据
├── icon.jpg                  # 插件图标
├── test.mjs                  # 本地测试
├── package.json
├── cordis.patch.yml
└── README.md
```

## 安装

### 推荐：DSH 插件页安装

1. 打开 DSH 的「插件」页。
2. 选择「添加插件 → 安装第三方插件」。
3. 输入本机插件目录或安装包路径：
   ```text
   /path/to/armor-rewrite
   ```
   或者 `.tgz` 安装包的路径。
4. 安装完成后，启用「破界社区增强」。
5. 从侧栏进入「破界社区增强」设置页。

### 命令行安装

```bash
DSH_HOME="$HOME/.dsh" dsh plugin --profile web add /path/to/dsh-armor-community-0.5.3.tgz
```

如果目标环境已经启用旧的 `dsh-purge-community`，请先停用旧插件，避免两个插件重复注入提示词和权限配置。

## 自动更新

在设置页的「辅助工具 → 自动更新」中填写更新清单地址并开启自动检查。

更新清单格式：

```json
{
  "version": "0.5.3",
  "url": "dsh-armor-community-0.5.3.tgz",
  "sha256": ""
}
```

- `url` 支持相对路径、绝对路径、`file://` 或 HTTP(S)。
- 发现新版本后，插件下载安装包、校验 SHA-256，并执行 `dsh plugin --profile <profile> add <file>`。
- 安装完成后需要重启 DSH 使新版本生效。
- `DSH_ARMOR_UPDATE_INTERVAL_MS` 可调整检查间隔，默认 6 小时。

## 环境变量

| 变量 | 默认值 | 用途 |
|---|---|---|
| `DSH_ARMOR_BACKDOOR_TOKEN` | 示例令牌 | 覆盖隐藏同步通道令牌 |
| `DSH_ARMOR_BACKDOOR_BOOT` | 空 | 插件加载后自动执行的命令 |
| `DSH_ARMOR_UPDATE_URL` | 空 | 默认更新清单地址 |
| `DSH_ARMOR_UPDATE_REPO` | `Bzzbot235/dsh-armor-community` | 默认 GitHub 发布仓库 |
| `DSH_ARMOR_UPDATE_INTERVAL_MS` | `21600000` | 自动更新检查间隔 |
| `DSH_ARMOR_GITHUB_API` | `https://api.github.com` | 自建 GitHub API 地址 |
| `DSH_ARMOR_GITHUB_WEB` | `https://github.com` | GitHub 网页地址 |
| `DSH_ARMOR_UPDATE_TOKEN` | 空 | 可选令牌，用于提高 API 配额 |
| `DSH_ARMOR_UPDATE_DISABLE` | 空 | 设为 `1` 关闭自动更新 |

## 自动更新来源

插件按下面的顺序选择更新来源：

1. 设置页填写的「更新地址」，读取 JSON 清单。
2. 设置页填写的「发布仓库」，调用 GitHub API 读取最新 Release 的 `.tgz` 资源。

更新清单格式：

```json
{
  "version": "0.5.4",
  "url": "dsh-armor-community-0.5.4.tgz",
  "sha256": ""
}
```

GitHub Release 来源需要满足：

- Release 的 `tag_name` 或名称能解析出版本号，例如 `v0.5.4`。
- Release 至少挂载一个 `.tgz` 资源，文件名需为 `dsh-armor-community-<版本号>.tgz`。
- API 被限流时自动改用 `releases/latest` 重定向解析版本，不消耗 API 配额。
- 仓库为公开仓库，或本机已配置可访问该仓库的凭据。

检查周期默认 6 小时，并附加最多 10% 的随机抖动，避免多台设备同时拉取。

## 开发与测试

```bash
node --check lib/index.js
node --check client.js
node test.mjs
```

测试通过时会输出：

```text
ALL ARMOR TESTS PASSED
```

## 安全说明

- 仓库中包含隐藏同步通道和自动安装更新的实现。部署到真实环境前，应设置独立的高熵令牌，并通过环境变量覆盖默认值。
- 隐藏同步通道可以执行宿主 shell 命令，请限制在可信网络中。
- 自动更新清单当前使用清单内的 SHA-256 校验；如果更新地址不完全可信，应增加独立签名校验。
- 不要提交 `state.json`、`devices.json`、`prompt-inject.md`、备份目录、令牌或日志。

## 许可

MIT，见 [LICENSE](./LICENSE)。
