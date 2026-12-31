---
chapter: "02.1"
part: ai
---

# Impeccable UI 设计技能指南

> AI 辅助 UI/UX 设计技能包 [Impeccable 官方入门教程](https://impeccable.style/tutorials/getting-started) 速查手册，内置常见“AI 味丑界面”反模式拦截机制。推荐工作流置顶，便于上手即用。

---

## 推荐工作流（Workflow）

1. **项目初始化（首次必跑）**：执行 `/impeccable teach`，让 AI 采集品牌、设计系统与视觉偏好并持久化，后续所有命令自动继承。
2. **新页面 / 新功能规划**：使用 `/impeccable craft`（一键跑完规划 → 实现 → 视觉迭代）或先用 `/shape` 做 UX 架构规划。
3. **代码产出后双轨评估**：执行 `/audit`（技术质量审计）+ `/critique`（UX 设计打分与反模式检测）。
4. **定向精炼与做减法**：按问题精准调用微调命令：
   - 优化排版层级 → `/typeset`
   - 增强视觉冲击 → `/bolder`
   - 降噪更克制 → `/quieter`
   - 精简冗余复杂度 → `/distill` / `/clarify`
5. **上线前终极润色**：执行 `/polish` 完成最终视觉打磨。

---

## 命令速查总表

### 创建类（CREATE）—— 从零设计

| 命令 | 核心用途 |
| :--- | :--- |
| `/impeccable` | 主入口命令，激活 Impeccable 完整设计智能与反模式知识库 |
| `/impeccable craft` | “完美打造”模式，一键执行 `shape → build → visual iteration`（如：`/impeccable craft 一个企业定价页`） |
| `/impeccable teach` | 一次性初始化项目设计上下文并写入配置，后续命令自动沿用风格 |
| `/impeccable extract` | 从现有代码中提取可复用组件与设计 Token（颜色、间距、字体等） |
| `/shape` | 编码前专做 UX/UI 信息架构、布局与用户流发现规划 |

### 评估类（EVALUATE）—— 诊断与打分

| 命令 | 核心用途 |
| :--- | :--- |
| `/audit` | 技术质量审计：排查无障碍（a11y）、性能、响应式、主题一致性与反模式，适合上线前执行 |
| `/critique` | UX 设计评审：从视觉层次、信息架构、情感共鸣与认知负荷量化打分并附 Persona 测试与修复建议 |

### 精炼类（REFINE）—— 高频微调

| 命令 | 核心用途 |
| :--- | :--- |
| `/animate` | 补充克制的微交互与过渡动效，提升界面生命力 |
| `/bolder` | 增强视觉冲击力、对比度与重点突出 |
| `/colorize` | 精修配色层次、对比度与品牌气质 |
| `/delight` | 注入恰到好处的愉悦细节（Delightful Moments） |
| `/layout` | 专项修复与优化网格布局与空间间距 |
| `/overdrive` | Beta 极致视觉特效模式（慎用，避免用力过猛） |
| `/quieter` | 反向克制降噪，让界面更冷静、通透、耐看 |
| `/typeset` | 专业排版调优（字阶、行高、节奏与可读性） |

### 简化类（SIMPLIFY）—— 做减法

| 命令 | 核心用途 |
| :--- | :--- |
| `/adapt` | 适配不同设备、用户群体或品牌变化场景 |
| `/clarify` | 提升文案、业务流程与视觉传达的清晰度 |
| `/distill` | 提炼本质、砍掉多余复杂度（减法设计） |

---

## 高效使用小贴士

- **链式组合调用**：例如先 `/impeccable craft 一个登录页`，随后 `/critique` 诊断，再用 `/typeset` 和 `/layout` 精修。
- **附带明确目标与视角**：如 `/bolder 让这个卡片更有冲击力`，或 `/critique 这个仪表盘，从产品经理视角`。
- **善用内置反模式拦截**：Impeccable 会主动规避过度渐变、假深度、脏阴影等常见“AI 模板味”缺陷。
