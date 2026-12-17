/**
 * dsh-cgdg-bid-chenk
 *
 * Host-only DSH bundle: publishes the uploaded `cgdg-bid-chenk` skill under
 * the invocation name `cgdg-bid-chenk-plugin` through the Host skill registry,
 * so it appears as an invocable skill beside its Plugins entry.
 *
 * The published name deliberately differs from the source skill's name. DSH
 * mounts a per-agent filesystem skill provider in a scope overlay, and an
 * overlay entry replaces a same-name global provider entry before rank is
 * considered. A distinct name avoids being shadowed by an existing user copy
 * at ~/.dsh/skills/cgdg-bid-chenk while leaving that copy untouched.
 *
 * The skill body and its reference checklist ship verbatim under
 * skills/cgdg-bid-chenk/, frontmatter included, so the same files stay valid
 * as a standalone skill directory. The registry consumes the markdown body
 * with its frontmatter block stripped; the description it publishes comes
 * from DESCRIPTION below.
 */

import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const SKILL_DIRECTORY = 'cgdg-bid-chenk'
const SKILL_NAME = 'cgdg-bid-chenk-plugin'
const PROVIDER_NAME = 'cgdg-bid-chenk'

/** Registry precedence for this provider's candidates (lower wins). */
const PLUGIN_SKILL_RANK = 350

const SKILL_DIR = new URL(`./skills/${SKILL_DIRECTORY}/`, import.meta.url)
const SKILL_URL = new URL('SKILL.md', SKILL_DIR)
const SKILL_FILE = fileURLToPath(SKILL_URL)
const RESOURCE_BASE = {
  kind: 'directory',
  path: fileURLToPath(SKILL_DIR),
}

const DESCRIPTION =
  '【DSH 插件版】央企投标/应答文件递交前合规自检（服务/工程/资格三合一）：以招标采购文件为唯一标准，按资格预审、资格后审、标内符合性审查三阶段核对申请/投标文件，输出通过/不通过与 P0/P1/P2 双轨结论及逐项核对清单。当用户要求"检查投标/应答文件合规性""核查资格条件""排查废标/否决风险""递交前自检""央企投标审查"时使用；面向中央企业及其所属企业，仅限招标法体系与企业自主采购，不涉及政府采购、单一来源。内置按废标类型、评审内容、否决事项三级分类的否决风险查漏清单，规则即审查项，判定一律以招标采购文件条款原文为准。'

const CANDIDATE = {
  name: SKILL_NAME,
  description: DESCRIPTION,
  invocation: { modelInvocable: true, userInvocable: true },
  provider: PROVIDER_NAME,
  source: 'bundled',
  path: SKILL_FILE,
  resourceBase: RESOURCE_BASE,
  rank: PLUGIN_SKILL_RANK,
  locator: SKILL_URL,
}

const PROVIDER = {
  name: PROVIDER_NAME,
  list: () => Promise.resolve([CANDIDATE]),
  async get(candidate) {
    return {
      name: candidate.name,
      description: candidate.description,
      invocation: candidate.invocation,
      provider: candidate.provider,
      source: candidate.source,
      path: candidate.path,
      resourceBase: candidate.resourceBase,
      content: stripFrontmatter(await readFile(SKILL_URL, 'utf8')),
    }
  },
}

export const name = 'skill-cgdg-bid-chenk'
export const inject = ['skills']

export function apply(ctx) {
  ctx.skills.registerProvider(() => PROVIDER)
}

/**
 * Drops a leading YAML frontmatter block, tolerating LF or CRLF and a BOM.
 * A document without frontmatter is returned unchanged.
 */
function stripFrontmatter(markdown) {
  const match = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(markdown)
  return match === null ? markdown : markdown.slice(match[0].length)
}
