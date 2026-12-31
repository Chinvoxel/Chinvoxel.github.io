---
chapter: "01.1"
part: dev
---

# 编码规范与术语

> 长期遵守的前端工程编码规范、模块化拆分原则与关键 UI 术语速查（非一次性提示词）。研发各环节快捷指令见 [frontend-workflow调用模板.md](/prompts/workflow/frontend-workflow) 与 [高频短指令与审查汇编.md](/prompts/workflow/quick-commands)。

---

## 核心设计原则

- **模板纯净（Logic-Free）**：上半段专注数据准备与状态编排，下半段专注视图组装，逻辑与模板边界清晰。
- **单一事实源（Say it once, say it well）**：核心业务规则、枚举与约定只在一处定义，避免多处复制漂移。
- **代码即文档（Self-documenting）**：注释克制且有信息增量，只说明 Why（业务意图、兼容性、异常兜底与时序边界），不复述代码语法。

---

## 前端实现与模块化约束

- **现代语法优先**：在项目浏览器支持矩阵内优先使用现代 TS / JS 语法（`const` / `let`、解构、可选链、`async/await` 与语义化常量），避免无必要的 `var` 与过时垫片。
- **聚合导出与目录边界**：组件和 Hooks 优先通过目录入口聚合导出，减少零散的深层路径引用；页面与 Composable 禁止直接 import mocks，Mock 数据仅经 API 层进入数据流。
- **复杂度预警拆分（非机械行数阈值）**：单文件约 400 行、单 Hook 约 150 行或同时管理 ≥3 类独立状态时触发拆分预警，按单一职责拆分，不为了凑行数硬拆，也不提前抽象仅用一次的 helper。
- **样式选型边界**：Tailwind CSS 优先，但不为强行使用原子类硬塞复杂 CSS 变量；静态背景图、复杂伪元素或第三方组件深层穿透优先使用克制的 `<style scoped>`。
- **信任边界单次校验**：外部数据在进入应用的边界处做完整校验，内部依赖 TypeScript 静态类型流转，避免层层重复防御或无依据的 `try/catch` 膨胀；但不省略必要的权限校验、防重复提交与异常反馈。
- **尊重前后端分工**：不替后端做未约定的业务决策；Mock 阶段亦不得破坏真实交互契约。

---

## API 与枚举规范

### API 协议纯洁性

- 接口声明文件仅负责描述请求路径、方法与类型契约，禁止混入业务判断或数据处理逻辑。
- 涉及公共请求拦截、错误映射或字段适配时，放入职责明确的请求层或适配层。
- 严格对齐后端已确认契约，不以前端临时假设污染生产接口。

### 枚举与常量规范

- 可枚举值统一收口至 `/enums` 目录，使用 `Object.freeze` 定义并补齐 JSDoc `@enum` 与 `@property` 注释；不可枚举但复用的业务值提取为就近语义常量，消除魔法数字。

```javascript
/**
 * 比赛主页的 tab 模块
 * @readonly
 * @enum {string}
 * @property {string} LIVE 赛况
 * @property {string} CHAT 聊天
 * @property {string} CHATROOM 直播
 * @property {string} DATA 数据
 * @property {string} SQUAD 阵容
 * @property {string} INJURY 伤停
 * @property {string} VIP 情报
 * @property {string} FORECAST 方案
 * @property {string} AI AI工具主页
 */
export const MatchPageTab = Object.freeze({
  LIVE: 'live',
  CHAT: 'chat',
  CHATROOM: 'chatroom',
  DATA: 'data',
  SQUAD: 'squad',
  INJURY: 'injury',
  VIP: 'vip',
  FORECAST: 'forecast',
  AI: 'ai'
})
```

---

## 高频 UI 与布局专业术语

- **GPU 模糊重影（Backdrop Blur Bleeding）**：面板尺寸剧烈变化时，`backdrop-blur-xl` 等滤镜在重绘过程中产生渲染拖影与模糊伪影。
- **流式网格排版（Fluid Grid Layout）**：按容器宽度自适应分配列数与间距的响应式网格结构。
- **居中放大轮播 / 画廊模式（Centered Slides Carousel / Gallery View）**：焦点卡片居中放大、两侧卡片弱化预览的轮播交互形态。
- **图表与设计建模语言**：Mermaid、PlantUML、架构图、OpenAPI 流程、SQL ER 图。
- 更多视觉对齐、间距与色值排错词库见 [UI优化关键词库.md](/prompts/ui/ui-keywords)。
