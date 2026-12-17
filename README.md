# dsh-cgdg-bid-chenk

面向 DeepSeek Harness（DSH）的纯宿主端插件包，将 **`cgdg-bid-chenk`** 技能——「央企投标合规审查（服务/工程/资格三合一）」——注册到 DSH 的宿主技能注册表，发布为可调用的 **`cgdg-bid-chenk-plugin`** 技能。

技能只包含提示词与一份查漏清单：没有可执行脚本、不联网、不额外注册工具或界面。

## 能力

- 以招标采购文件为唯一判定标准，覆盖资格预审、资格后审与递交后标内符合性审查。
- 输出通过/不通过、满足/偏离/不满足等结论，P0/P1/P2 风险分级、逐项核对表与整改建议。
- 扫描版 PDF 依赖模型的多模态读图能力；无法读取时按技能规则如实标注为不通过或核对不足。
- 内置按「废标类型｜评审内容｜否决事项」三级组织的否决风险查漏清单；清单只作排查线索，判定以招标采购文件条款原文为准。
- 仅限中央企业及其所属企业，适用招标法体系与企业自主采购，不涉及政府采购和单一来源。
- 只做文档内比对，不引入外部数据，不鉴定签章真伪，不代写或伪造投标材料。

典型触发语句：

- “检查投标/应答文件合规性”
- “核查资格条件”
- “排查废标/否决风险”
- “递交前自检”
- “央企投标审查”

## 调用名称

插件发布的技能名为 **`cgdg-bid-chenk-plugin`**，随包的源技能目录仍为 `skills/cgdg-bid-chenk/`。

当前 DSH 运行时把文件系统技能提供者挂载在每个 Agent 的作用域覆盖层中；同一技能名在覆盖层出现时会直接替换全局层候选，优先值只在同一层内比较。若插件沿用 `cgdg-bid-chenk`，用户目录 `~/.dsh/skills/cgdg-bid-chenk` 下已有的副本会遮蔽插件提供者。插件使用独立名称后，两者可并存，且不会修改或删除用户已有技能。

直接说“用插件版检查投标文件合规性”，或让 Agent 加载 `cgdg-bid-chenk-plugin` 技能即可。

## 安装与启用

在 DSH 插件管理器中使用本仓库地址安装，或选择本地克隆目录；安装后在「插件」页面启用。发布包可从 [GitHub Releases](https://github.com/zbxll20260827/dsh-cgdg-bid-chenk/releases) 获取。

市场收录后，可直接在 DSH 插件市场搜索安装；市场条目的「安装」按钮会生成适合当前 DSH 版本的安装命令。源码仓库地址为 <https://github.com/zbxll20260827/dsh-cgdg-bid-chenk>。

停用插件后，`cgdg-bid-chenk-plugin` 会从会话的可用技能中移除；卸载插件不会影响用户目录中已有的同名源技能 `cgdg-bid-chenk`。

## 目录结构

| 文件 | 作用 |
| --- | --- |
| `index.js` | 宿主插件入口：在 `ctx.skills` 上注册提供者，发布 `cgdg-bid-chenk-plugin` |
| `cordis.patch.yml` | 插件包补丁：向组合插入一行宿主条目 `skill-cgdg-bid-chenk` |
| `skills/cgdg-bid-chenk/SKILL.md` | 上传的技能正文副本（保留 YAML frontmatter） |
| `skills/cgdg-bid-chenk/references/rules-distilled.md` | 上传的否决风险查漏清单副本 |
| `locale/zh.json`、`locale/en.json` | 「插件」页面展示的中英文标题与说明 |
| `icon.svg` | 36×36 透明背景的图标 |
| `package.json` | DSH 插件包元数据、导出入口与 `dsh.bundle` 清单 |
| `LICENSE` | MIT 许可证文本 |

## 工作方式

- `index.js` 只导入 Node 内置模块（`node:fs/promises`、`node:url`），不依赖任何 `@deepseek-ai/*` 包，用户无需安装 `node_modules`。
- 技能列表由 `ctx.skills.registerProvider` 提供；`SKILL.md` 正文按需惰性读取，只在加载技能时读取文件。
- 返回的技能名为 `cgdg-bid-chenk-plugin`，正文去掉 YAML frontmatter、保留完整 Markdown 内容；因此 `SKILL.md` 仍可脱离插件作为独立技能文件使用。
- `resourceBase` 指向插件包内的 `skills/cgdg-bid-chenk/`，技能正文引用的 `references/rules-distilled.md` 随包提供。插件不读取或依赖用户目录下可能存在的同名技能。
- 候选来源标为 `bundled`，同一注册层内优先值为 `350`（数值越小越优先）；模型调用与用户显式调用均开放。

适用范围、金额、报价、保证金、串标等“提示”项，以及报告格式与降级规则，均以 `SKILL.md` 原文为准。

## 来源与许可

技能内容作者：小风（源技能版本 1.0.0）。随包的技能文件保持原文；插件宿主入口、打包与展示元数据采用 MIT 许可证，详见 `LICENSE`。
