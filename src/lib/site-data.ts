import type { CoordinatesKey, Lang } from "@/lib/i18n";

export const SITE_META = {
  email: "chenxiaoyou19@gmail.com",
  githubUrl: "https://github.com/chenxiaoyou",
  repoUrl: "https://github.com/chenxiaoyou/chenxiaoyou.github.io",
  githubHandle: "@chenxiaoyou",
  resumePdf: "/assets/resume.pdf",
  iconUrl: "/assets/favicon.svg?v=a1",
  siteUrl: "https://www.chenxiaoyou.com",
  sameAs: ["https://github.com/chenxiaoyou"] as readonly string[],
} as const;

export type ProjectCategory = "fullstack" | "quality";

export type ProjectItem = {
  id: string;
  slug: string;
  category: ProjectCategory;
  name: string;
  nameEn?: string;
  roleZh: string;
  roleEn: string;
  statusZh: string;
  statusEn: string;
  summaryZh: string;
  summaryEn: string;
  detailZh: string;
  detailEn: string;
  nodesZh: readonly [string, string, string, string];
  nodesEn: readonly [string, string, string, string];
  nodeNotesZh: readonly [string, string, string, string];
  nodeNotesEn: readonly [string, string, string, string];
  problemZh: string;
  problemEn: string;
  tradeoffsZh: readonly { title: string; detail: string }[];
  tradeoffsEn: readonly { title: string; detail: string }[];
  outcomesZh: readonly string[];
  outcomesEn: readonly string[];
  relatedBlogSlugs: readonly string[];
  stack: readonly { label: string; icon?: string }[];
  href: string | null;
};

export function localizeProject(project: ProjectItem, lang: Lang) {
  return {
    ...project,
    name: lang === "en" && project.nameEn ? project.nameEn : project.name,
    role: lang === "zh" ? project.roleZh : project.roleEn,
    status: lang === "zh" ? project.statusZh : project.statusEn,
    summary: lang === "zh" ? project.summaryZh : project.summaryEn,
    detail: lang === "zh" ? project.detailZh : project.detailEn,
    problem: lang === "zh" ? project.problemZh : project.problemEn,
    nodes: lang === "zh" ? project.nodesZh : project.nodesEn,
    nodeNotes: lang === "zh" ? project.nodeNotesZh : project.nodeNotesEn,
    tradeoffs: lang === "zh" ? project.tradeoffsZh : project.tradeoffsEn,
    outcomes: lang === "zh" ? project.outcomesZh : project.outcomesEn,
  };
}

export const PROJECTS: readonly ProjectItem[] = [
  {
    id: "mewcode",
    slug: "mewcode",
    category: "fullstack",
    name: "mewcode",
    roleZh: "Coding Agent 源码拆解与运行时",
    roleEn: "Coding Agent internals & runtime",
    statusZh: "持续拆解",
    statusEn: "Active study",
    summaryZh: "从源码层面逐个拆解 Coding Agent 的核心机制与工程边界。",
    summaryEn: "Dissecting the runtime mechanics of a Coding Agent from source code.",
    detailZh: "聚焦 agent loop、工具调用与权限边界、上下文记忆压缩以及多智能体协作链路。",
    detailEn: "Covers the agent loop, tool calls and permission boundaries, context compaction, and multi-agent coordination.",
    nodesZh: ["Agent Loop", "工具与权限", "记忆压缩", "多智能体协作"],
    nodesEn: ["Agent loop", "Tools & guards", "Context memory", "Multi-agent"],
    nodeNotesZh: [
      "有界状态机驱动 Reasoning → Tool → Observation 循环，支持步数上限与错误回退。",
      "工具执行前统一经过 Schema 校验、路径沙箱与高危操作权限拦截。",
      "按预算对历史工具输出做摘要压缩，保留关键事实与最新上下文窗口。",
      "通过任务分派与结果回传解耦主从 Agent，避免长对话上下文相互污染。",
    ],
    nodeNotesEn: [
      "Bounded state machine driving Reasoning → Tool → Observation with step limits and fallback.",
      "Every tool call passes schema validation, path guards, and explicit permission checks.",
      "Budget-aware compaction summarizes older tool outputs while preserving key facts.",
      "Task delegation isolates sub-agent transcripts so long runs do not pollute parent context.",
    ],
    problemZh: "开源 Coding Agent 往往被包装成神秘的黑盒提示词工程, 但在真实代码库里决定稳定性的核心其实是状态机边界, 工具权限控制和上下文预算管理.",
    problemEn: "Coding Agents are often treated as prompt magic, yet what keeps them reliable inside real repositories is bounded state transitions, explicit tool guards, and disciplined context budgeting.",
    tradeoffsZh: [
      { title: "有界循环优于无限重试", detail: "显式限制步数并区分可恢复与终止错误, 避免 Token 失控和状态漂移." },
      { title: "工具权限前置校验", detail: "所有文件与命令调用统一经过 Schema 与路径沙箱校验, 而不是依赖模型自律." },
      { title: "上下文摘要而非全量保留", detail: "在窗口预算接近阈值时对历史工具输出做结构化压缩, 保留关键事实与最新变更." },
    ],
    tradeoffsEn: [
      { title: "Bounded loops over open-ended retries", detail: "Explicit step caps and typed error outcomes prevent runaway token spend and state drift." },
      { title: "Enforced guards before execution", detail: "File and shell tools pass schema validation and path sandboxing instead of relying on prompt obedience." },
      { title: "Budgeted compaction over full transcripts", detail: "Older tool outputs are summarized structurally to keep active context crisp without losing facts." },
    ],
    outcomesZh: [
      "沉淀了可运行的 TypeScript 最小运行时仓库 mini-agent-runtime, 便于逐模块对照源码验证.",
      "输出配套长文拆解 Agent Loop, 权限边界与多智能体上下文隔离的工程取舍.",
    ],
    outcomesEn: [
      "Published the minimal TypeScript runtime repository mini-agent-runtime for hands-on experimentation.",
      "Documented the core trade-offs across agent loops, permission boundaries, and sub-agent isolation.",
    ],
    relatedBlogSlugs: ["coding-agent-architecture", "agent-tool-approval"],
    stack: [
      { label: "TypeScript", icon: "/assets/icons/typescript.svg" },
      { label: "Agent Loop" },
      { label: "Tools & Memory" },
    ],
    href: "https://github.com/chenxiaoyou/mini-agent-runtime",
  },
  {
    id: "api",
    slug: "api-auto-test",
    category: "quality",
    name: "api_auto_test",
    roleZh: "分层接口自动化回归框架",
    roleEn: "Layered API regression framework",
    statusZh: "建设中",
    statusEn: "In progress",
    summaryZh: "自建接口自动化回归框架，采用 pytest 分层与数据驱动设计。",
    summaryEn: "A self-built API regression framework with layered, data-driven pytest architecture.",
    detailZh: "打通 Allure 测试报告与 Jenkins 定时及触发调度，形成一体化接口回归与发布前门禁能力。",
    detailEn: "Connects Allure reporting and Jenkins scheduling into a unified automated regression and CI gate workflow.",
    nodesZh: ["数据驱动用例", "Pytest 分层", "Jenkins 调度", "Allure 报告"],
    nodesEn: ["Data-driven cases", "Layered Pytest", "Jenkins pipeline", "Allure report"],
    nodeNotesZh: [
      "YAML/JSON 参数化分离测试数据与断言逻辑，新增场景无需复制脚本。",
      "按 Smoke / Core / Nightly 分层执行，PR 门禁控制在 3 分钟内完成。",
      "支持变更触发与定时巡检双模式，失败自动阻断合入并通知责任人。",
      "自动汇总失败堆栈、请求快照与耗时趋势，加速回归问题定位。",
    ],
    nodeNotesEn: [
      "Parameterized YAML/JSON separates test data from assertions for clean reuse.",
      "Split into Smoke, Core, and Nightly tiers to keep PR gates under three minutes.",
      "Runs on merge events and schedules, blocking risky releases with instant alerts.",
      "Aggregates failure traces, request payloads, and latency trends for fast triage.",
    ],
    problemZh: "自动化回归容易陷入两大陷阱: 全量执行太慢导致开发者绕过门禁, 以及脚本与测试数据高度耦合导致维护成本飙升.",
    problemEn: "Automated API suites often fail in two ways: slow full-suite runs that developers bypass, and tightly coupled scripts that become expensive to maintain.",
    tradeoffsZh: [
      { title: "分层执行与 3 分钟预算", detail: "将用例划分为 Smoke / Core / Nightly, 确保 PR 阶段快速反馈且高信噪比." },
      { title: "数据与断言彻底解耦", detail: "通过 YAML/JSON 管理输入与预期输出, 降低新增接口场景的重复代码." },
      { title: "可读的失败诊断报告", detail: "借助 Allure 附带请求快照, 耗时与堆栈信息, 缩短问题定位链路." },
    ],
    tradeoffsEn: [
      { title: "Tiered execution with a 3-minute budget", detail: "Smoke, Core, and Nightly tiers keep pull-request gates fast and high-signal." },
      { title: "Data decoupled from assertions", detail: "YAML/JSON fixtures separate test inputs from logic to reduce boilerplate duplication." },
      { title: "Actionable failure diagnostics", detail: "Allure reports attach request snapshots, latency trends, and traces to speed up triage." },
    ],
    outcomesZh: [
      "打通了本地编写, Jenkins 变更触发, 定时巡检与 Allure 归因报告的完整回归闭环.",
      "沉淀了<把 CI 质量门禁做成产品>实践方法论, 指导门禁信噪比治理.",
    ],
    outcomesEn: [
      "Connected authoring, Jenkins triggers, scheduled patrols, and Allure triage into one regression workflow.",
      "Distilled the practices into an engineering note on treating CI quality gates as an internal product.",
    ],
    relatedBlogSlugs: ["ci-quality-gate-as-a-product"],
    stack: [
      { label: "Python", icon: "/assets/icons/python.svg" },
      { label: "Jenkins", icon: "/assets/icons/jenkins.svg" },
      { label: "Allure" },
    ],
    href: null,
  },
  {
    id: "mewhelp",
    slug: "mewhelp",
    category: "fullstack",
    name: "mewhelp",
    roleZh: "可观测 RAG 知识库助手",
    roleEn: "Observable RAG assistant",
    statusZh: "学习中",
    statusEn: "Learning",
    summaryZh: "拆解 RAG 知识库助手的完整全栈检索与生成链路。",
    summaryEn: "Tracing the full-stack ingestion, retrieval, and generation pipeline of a RAG assistant.",
    detailZh: "覆盖文档切片、语义检索召回与增强生成，并接入 Langfuse 追踪每一次检索质量与延迟。",
    detailEn: "Follows document ingestion, semantic retrieval recall, and grounded generation monitored end-to-end with Langfuse.",
    nodesZh: ["知识库构建", "语义检索召回", "增强生成", "Langfuse 追踪"],
    nodesEn: ["Knowledge base", "Retrieval recall", "Grounded reply", "Langfuse traces"],
    nodeNotesZh: [
      "按标题层级切片并写入元数据标签，降低跨段落语义割裂。",
      "混合向量与关键词召回，并按 Top-K 与相关性阈值过滤噪声。",
      "要求生成结果附带来源片段引用，降低幻觉与无依据回答风险。",
      "用 Langfuse 记录每次检索耗时、召回片段与评分，支撑版本对比。",
    ],
    nodeNotesEn: [
      "Heading-aware chunking with metadata tags keeps document context intact.",
      "Hybrid dense and keyword retrieval filtered by Top-K and relevance thresholds.",
      "Grounded replies cite retrieved passages to curb unsupported claims.",
      "Langfuse traces record latency, retrieved chunks, and eval scores per run.",
    ],
    problemZh: "调试 RAG 应用时如果只看最终回答, 很难区分问题出在切片策略, 向量召回噪声, 还是生成阶段的提示词约束不足.",
    problemEn: "Evaluating only the final RAG answer makes it hard to tell whether a failure came from chunking, noisy retrieval recall, or weak generation grounding.",
    tradeoffsZh: [
      { title: "按标题层级语义切片", detail: "保留章节元数据, 避免固定字数切片把关键结论截断到两个片段." },
      { title: "嵌套 Span 全链路追踪", detail: "在 Langfuse 中拆分 retrieve 与 generate Span, 独立监控召回耗时与结果质量." },
      { title: "强制引用来源片段", detail: "要求生成回答标注出处, 降低幻觉并便于人工抽检." },
    ],
    tradeoffsEn: [
      { title: "Heading-aware chunking", detail: "Preserves section metadata so fixed-length splits do not sever context mid-thought." },
      { title: "Nested trace spans", detail: "Separating retrieve and generate spans in Langfuse isolates recall latency from model output." },
      { title: "Citation-grounded replies", detail: "Requiring source passage references curbs unsupported claims and simplifies review." },
    ],
    outcomesZh: [
      "实现了检索与生成阶段的独立观测, 支持不同 top_k 与切片策略的量化对比.",
      "沉淀了<用 Langfuse 追踪每一次 RAG 召回>实操笔记.",
    ],
    outcomesEn: [
      "Enabled side-by-side comparison of chunking strategies and top_k settings through structured traces.",
      "Captured the instrumentation workflow in a dedicated article on RAG observability with Langfuse.",
    ],
    relatedBlogSlugs: ["langfuse-rag-observability"],
    stack: [
      { label: "Langfuse", icon: "/assets/icons/langfuse.svg" },
      { label: "Python", icon: "/assets/icons/python.svg" },
      { label: "RAG" },
    ],
    href: null,
  },
  {
    id: "eval",
    slug: "ai-eval-practice",
    category: "quality",
    name: "AI 评测实践",
    nameEn: "AI Eval Practice",
    roleZh: "Agent 质量回归评测体系",
    roleEn: "AI agent evaluation practice",
    statusZh: "规划中",
    statusEn: "Planned",
    summaryZh: "用测试开发的工程方法为 AI Agent 建立可重复的效果评测基线。",
    summaryEn: "Applying test development engineering discipline to evaluate AI agents.",
    detailZh: "先建立场景评测集与量化指标体系，再落地 LLM-as-judge 与版本间的效果回归门禁。",
    detailEn: "Starts with curated eval datasets and metric suites before landing LLM-as-judge and cross-version regression gates.",
    nodesZh: ["场景评测集", "核心指标体系", "LLM-as-judge", "版本效果回归"],
    nodesEn: ["Eval datasets", "Metric suite", "LLM-as-judge", "Quality regression"],
    nodeNotesZh: [
      "沉淀真实高频与边界 Case，形成可版本化管理的黄金评测集。",
      "量化任务完成率、工具调用准确率、延迟与 Token 成本四类指标。",
      "结合确定性断言与裁判模型，对主观回答做一致性打分校验。",
      "在每次 Prompt 或模型升级前自动跑基线对比，防止指标静默退化。",
    ],
    nodeNotesEn: [
      "Curated real-world and edge-case scenarios stored as versioned golden sets.",
      "Tracks task success, tool accuracy, latency, and token cost side by side.",
      "Combines deterministic assertions with calibrated judge scoring.",
      "Runs baseline diffs before every prompt or model upgrade to catch regressions.",
    ],
    problemZh: "LLM 输出具有随机性, 仅靠人工抽检很难在 Prompt 或模型升级时及时发现\"部分场景悄悄退化\"的问题.",
    problemEn: "Non-deterministic LLM outputs make manual spot checks unreliable for catching silent regressions during prompt or model upgrades.",
    tradeoffsZh: [
      { title: "确定性断言优先", detail: "对工具参数 Schema, 引用存在性和状态机终态优先使用规则校验, 减少裁判模型波动." },
      { title: "黄金评测集版本化", detail: "将真实高频问题与边界 Case 纳入仓库管理, 支持跨版本可重复复现." },
      { title: "多维指标联合权衡", detail: "同时观测任务完成率, 延迟与 Token 成本, 避免为了单一分数牺牲体验." },
    ],
    tradeoffsEn: [
      { title: "Deterministic assertions first", detail: "Tool schemas, citations, and terminal states are checked with exact rules before invoking a judge model." },
      { title: "Versioned golden datasets", detail: "High-frequency and edge-case scenarios live under version control for repeatable comparisons." },
      { title: "Balanced metric suites", detail: "Task success, latency, and token cost are tracked together to avoid gaming a single score." },
    ],
    outcomesZh: [
      "确立了从场景集, 指标体系到版本回归门禁的渐进落地路径.",
      "与 mewhelp 可观测追踪链路协同, 将线上 bad case 沉淀为新评测样例.",
    ],
    outcomesEn: [
      "Defined a staged roadmap from golden datasets and metric suites to automated regression gates.",
      "Designed to pair with mewhelp tracing so production edge cases feed straight back into eval sets.",
    ],
    relatedBlogSlugs: ["langfuse-rag-observability", "ci-quality-gate-as-a-product", "agent-tool-approval"],
    stack: [
      { label: "Python", icon: "/assets/icons/python.svg" },
      { label: "LLM-as-judge" },
      { label: "Eval Sets" },
    ],
    href: null,
  },
];

export const FEATURED_PROJECTS = {
  fullstack: PROJECTS.find((project) => project.id === "mewcode")!,
  quality: PROJECTS.find((project) => project.id === "api")!,
};

export type UsesGroup = {
  id: string;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  items: readonly {
    name: string;
    noteZh: string;
    noteEn: string;
  }[];
};

export const USES_GROUPS: readonly UsesGroup[] = [
  {
    id: "dev",
    titleZh: "开发语言与框架",
    titleEn: "Development & Languages",
    descZh: "构建现代 Web 应用, 工程工具与自动化脚手架的核心组合.",
    descEn: "Core languages and frameworks for web apps, tooling, and automation.",
    items: [
      { name: "TypeScript", noteZh: "前端界面, 开发者工具与 Agent 运行时的主力语言.", noteEn: "Primary language for UI, developer tooling, and agent runtimes." },
      { name: "Python", noteZh: "接口自动化回归, 评测脚本与服务端工具.", noteEn: "API regression suites, evaluation pipelines, and backend automation." },
      { name: "Astro 5 & MDX", noteZh: "内容驱动静态站点与双语技术博客发布.", noteEn: "Content-driven static sites and bilingual MDX technical writing." },
      { name: "Tailwind CSS v4", noteZh: "基于 @theme 语义变量的设计系统与极简排版.", noteEn: "Tokenized utility styling powered by semantic CSS variables." },
    ],
  },
  {
    id: "ai",
    titleZh: "AI 工程与可观测性",
    titleEn: "AI Engineering & Observability",
    descZh: "把工程边界, 可追踪性与回归评测引入 LLM 应用开发.",
    descEn: "Bringing tracing, guardrails, and evaluation rigor to LLM engineering.",
    items: [
      { name: "Langfuse", noteZh: "记录 RAG 切片, 检索召回与生成的嵌套 Span 与延迟.", noteEn: "Nested span tracing for chunking, retrieval recall, and generation latency." },
      { name: "Coding Agents", noteZh: "从源码拆解 Agent Loop, 工具沙箱与上下文压缩机制.", noteEn: "Source-level study of agent loops, tool guards, and context compaction." },
      { name: "LLM-as-judge", noteZh: "结合确定性断言与裁判模型完成版本效果基线对比.", noteEn: "Calibrated scoring paired with deterministic checks for version diffs." },
    ],
  },
  {
    id: "quality",
    titleZh: "质量工程与 CI/CD",
    titleEn: "Quality Engineering & CI/CD",
    descZh: "让自动化测试与发布门禁真正保持快速, 低噪声且可定位.",
    descEn: "Keeping automated regression suites fast, low-noise, and actionable.",
    items: [
      { name: "Pytest & Playwright", noteZh: "分层接口回归与关键路径端到端校验.", noteEn: "Layered API regression and critical-path end-to-end checks." },
      { name: "Allure", noteZh: "聚合失败堆栈, 请求快照与耗时趋势报告.", noteEn: "Failure diagnostics with request snapshots and latency trends." },
      { name: "Jenkins & GitHub Actions", noteZh: "发布前质量门禁, 静态检查与自动化巡检.", noteEn: "Merge quality gates, static verification, and scheduled patrols." },
      { name: "Docker / Grafana / Prometheus", noteZh: "可复现运行环境与线上核心指标监控.", noteEn: "Reproducible environments and core reliability monitoring." },
    ],
  },
  {
    id: "site",
    titleZh: "本站架构构成",
    titleEn: "How This Site Is Built",
    descZh: "围绕零运行时膨胀, 双语静态化与严格安全策略搭建.",
    descEn: "Engineered for zero-framework overhead, static i18n, and strict security.",
    items: [
      { name: "Zero-Framework Client", noteZh: "全站零前端框架运行时, 纯原生 CSS :has() 与轻量 TypeScript.", noteEn: "Zero client framework runtime across all routes using CSS :has() and vanilla TS." },
      { name: "Self-Hosted Fonts", noteZh: "Latin 子集 Inter Variable(带度量覆盖)与按需预加载 Fira Code.", noteEn: "Metric-matched Inter Variable subset and article-only Fira Code preload." },
      { name: "Strict Script CSP", noteZh: "SHA-256 哈希白名单彻底移除 script-src unsafe-inline.", noteEn: "SHA-256 allowlist eliminates unsafe-inline from script-src." },
      { name: "Vercel + CI Gates", noteZh: "托管于 Vercel, 每次推送运行类型检查, 死链校验与预算断言.", noteEn: "Hosted on Vercel with automated type, dead-link, and bundle budget checks." },
    ],
  },
];

export type StackGroupKey = "frontend" | "backend" | "ai-quality";

export type StackIconKey = "astro" | "react" | "tailwind" | "agent" | "eval";

export type StackGroup = {
  key: StackGroupKey;
  titleZh: string;
  titleEn: string;
  descZh: string;
  descEn: string;
  items: readonly {
    name: string;
    noteZh: string;
    noteEn: string;
    icon?: string;
    iconKey?: StackIconKey;
  }[];
};

export const TECH_STACK: readonly StackGroup[] = [
  {
    key: "frontend",
    titleZh: "前端与界面工程",
    titleEn: "Frontend & UI",
    descZh: "打造零布局偏移，响应迅速的现代 Web 界面。",
    descEn: "Zero-CLS, fast, and accessible web interfaces with clean design tokens.",
    items: [
      { name: "TypeScript", noteZh: "端到端类型约束", noteEn: "End-to-end strict typing", icon: "/assets/icons/typescript.svg" },
      { name: "Astro 5 & MDX", noteZh: "内容驱动静态极速渲染", noteEn: "Zero-JS static & MDX publishing", iconKey: "astro" },
      { name: "React 19", noteZh: "交互岛屿与复杂状态", noteEn: "Interactive islands & state", iconKey: "react" },
      { name: "Tailwind CSS", noteZh: "语义化设计变量系统", noteEn: "Tokenized utility architecture", iconKey: "tailwind" },
    ],
  },
  {
    key: "backend",
    titleZh: "后端与基础设施",
    titleEn: "Backend & Infra",
    descZh: "可靠的 API 服务、容器化部署与 CI 流水线。",
    descEn: "Reliable services, reproducible containers, and automated pipelines.",
    items: [
      { name: "Python", noteZh: "服务端工具与自动化核心", noteEn: "Services & automation backbone", icon: "/assets/icons/python.svg" },
      { name: "Docker & Linux", noteZh: "可复现运行与部署环境", noteEn: "Reproducible runtime environments", icon: "/assets/icons/docker.svg" },
      { name: "Jenkins & Git CI", noteZh: "发布前流水线与门禁编排", noteEn: "Release pipelines & merge guards", icon: "/assets/icons/jenkins.svg" },
      { name: "Grafana & Prometheus", noteZh: "核心链路监控与指标追踪", noteEn: "Metrics & reliability monitoring", icon: "/assets/icons/grafana.svg" },
    ],
  },
  {
    key: "ai-quality",
    titleZh: "AI 工程与质量体系",
    titleEn: "AI & Quality Engineering",
    descZh: "将可验证、可观测的工程方法引入 Agent 开发。",
    descEn: "Bringing verifiable, observable engineering rigor to LLM & agent systems.",
    items: [
      { name: "Langfuse & RAG", noteZh: "全链路 Trace 与召回评测", noteEn: "End-to-end trace & recall eval", icon: "/assets/icons/langfuse.svg" },
      { name: "Coding Agents", noteZh: "Agent Loop、工具与记忆架构", noteEn: "Loop, tool guards & memory", iconKey: "agent" },
      { name: "Pytest & Playwright", noteZh: "分层接口与端到端回归", noteEn: "Layered API & E2E suites", icon: "/assets/icons/playwright.svg" },
      { name: "LLM-as-judge", noteZh: "版本效果基线与回归校验", noteEn: "Version quality regression gates", iconKey: "eval" },
    ],
  },
];

export type ExperienceItem = {
  id: string;
  kind: "work" | "education";
  current?: boolean;
  orgZh: string;
  orgEn: string;
  roleZh: string;
  roleEn: string;
  periodZh: string;
  periodEn: string;
  logo: string;
  summaryZh: string;
  summaryEn: string;
  highlightsZh?: readonly string[];
  highlightsEn?: readonly string[];
  cityId: CityCoordinate["id"];
  landmark: string;
  coordsShort: string;
};

export const EXPERIENCE: readonly ExperienceItem[] = [
  {
    id: "bytedance",
    kind: "work",
    current: true,
    orgZh: "字节跳动",
    orgEn: "ByteDance",
    roleZh: "测试开发与工程效能 · 全栈实践",
    roleEn: "Engineering Quality & Full-Stack Practice",
    periodZh: "2021.06 至今",
    periodEn: "2021.06 to Present",
    logo: "/assets/logo-bytedance.svg",
    summaryZh: "五年多专注构建可维护的自动化回归框架、可执行的 CI 质量门禁与可追踪的线上稳定性巡检体系，并延伸至全栈效能工具与 AI 评测实践。",
    summaryEn: "Five years building maintainable regression frameworks, enforceable CI quality gates, and traceable reliability patrols alongside full-stack developer tooling and AI evaluation.",
    highlightsZh: [
      "以分层与数据驱动构建接口自动化回归体系，让日常变更在提测前完成核心链路校验。",
      "把自动化用例、构建报告与调度流水线收口到发布前门禁，高风险改动直接阻断放行。",
      "覆盖线上关键路径的常态化巡检与异常追踪，缩短故障发现与定位链路。",
    ],
    highlightsEn: [
      "Layered, data-driven API regression suites verifying critical paths before changes reach release.",
      "Automated checks, Allure reports, and scheduled pipelines wired into CI to block risky merges early.",
      "Continuous production patrols and incident tracing to catch regressions and isolate root causes fast.",
    ],
    cityId: "beijing",
    landmark: "avic-plaza",
    coordsShort: "39.93°N",
  },
  {
    id: "bupt",
    kind: "education",
    orgZh: "北京邮电大学",
    orgEn: "Beijing University of Posts and Telecommunications",
    roleZh: "硕士 · 电子与通信工程",
    roleEn: "M.S. · Electronic and Communication Engineering",
    periodZh: "2018-2021",
    periodEn: "2018-2021",
    logo: "/assets/logo-bupt.png",
    summaryZh: "系统学习通信网络、协议架构与工程方法，奠定复杂分布式系统的分析视角。",
    summaryEn: "Graduate studies in communication networks and systems engineering, building analytical depth for complex software systems.",
    cityId: "beijing",
    landmark: "bupt-xitucheng-campus",
    coordsShort: "39.96°N",
  },
  {
    id: "njupt",
    kind: "education",
    orgZh: "南京邮电大学",
    orgEn: "Nanjing University of Posts and Telecommunications",
    roleZh: "本科 · 信息安全",
    roleEn: "B.S. · Information Security",
    periodZh: "2012-2016",
    periodEn: "2012-2016",
    logo: "/assets/logo-njupt.png",
    summaryZh: "主修信息安全与计算机基础，养成边界防御、风险建模与系统安全思维。",
    summaryEn: "Undergraduate degree in Information Security, grounding my engineering practice in threat modeling and system reliability.",
    cityId: "nanjing",
    landmark: "njupt-xianlin-campus",
    coordsShort: "32.05°N",
  },
];

export type CityLandmark = {
  id: string;
  slug: string;
  image: string;
  nameKey: CoordinatesKey;
  captionKey: CoordinatesKey;
  altKey: CoordinatesKey;
};

export type CityCoordinate = {
  id: "yangzhou" | "nanjing" | "beijing" | "suzhou";
  titleKey: CoordinatesKey;
  periodKey: CoordinatesKey;
  coordsLabel: string;
  inscriptionKey: CoordinatesKey;
  noteKey: CoordinatesKey;
  mapX: number;
  mapY: number;
  pctX: number;
  pctY: number;
  labelAlign: "right" | "top-right" | "left" | "bottom-left";
  shortLabelZh: string;
  shortLabelEn: string;
  landmarks: readonly CityLandmark[];
};

export const COORDINATES: readonly CityCoordinate[] = [
  {
    id: "yangzhou",
    titleKey: "cityYzTitle",
    periodKey: "cityYzPeriod",
    coordsLabel: "119.43°E · 32.40°N",
    inscriptionKey: "cityYzInscription",
    noteKey: "cityYzNote",
    mapX: 516.87,
    mapY: 687.24,
    pctX: 64.609,
    pctY: 74.7,
    labelAlign: "top-right",
    shortLabelZh: "扬州",
    shortLabelEn: "Yangzhou",
    landmarks: [
      {
        id: "yz-wuting",
        slug: "five-pavilion-bridge",
        image: "/assets/coordinates/yangzhou.jpg",
        nameKey: "lmYzWutingName",
        captionKey: "lmYzWutingCap",
        altKey: "cityYzAlt",
      },
      {
        id: "yz-wenchang",
        slug: "wenchang-pavilion",
        image: "/assets/coordinates/yz-wenchang.jpg",
        nameKey: "lmYzWenchangName",
        captionKey: "lmYzWenchangCap",
        altKey: "lmYzWenchangAlt",
      },
      {
        id: "yz-rapeseed",
        slug: "rapeseed-fields",
        image: "/assets/coordinates/yz-rapeseed.jpg",
        nameKey: "lmYzRapeseedName",
        captionKey: "lmYzRapeseedCap",
        altKey: "lmYzRapeseedAlt",
      },
    ],
  },
  {
    id: "nanjing",
    titleKey: "cityNjTitle",
    periodKey: "cityNjPeriod",
    coordsLabel: "118.78°E · 32.05°N",
    inscriptionKey: "cityNjInscription",
    noteKey: "cityNjNote",
    mapX: 471.52,
    mapY: 710.13,
    pctX: 58.939,
    pctY: 77.188,
    labelAlign: "left",
    shortLabelZh: "南京",
    shortLabelEn: "Nanjing",
    landmarks: [
      {
        id: "nj-wall",
        slug: "ming-city-wall",
        image: "/assets/coordinates/nj-maple.jpg",
        nameKey: "lmNjWallName",
        captionKey: "lmNjWallCap",
        altKey: "lmNjWallAlt",
      },
      {
        id: "nj-njupt",
        slug: "njupt-xianlin-campus",
        image: "/assets/coordinates/nanjing.jpg",
        nameKey: "lmNjNjuptName",
        captionKey: "lmNjNjuptCap",
        altKey: "cityNjAlt",
      },
      {
        id: "nj-qinhuai",
        slug: "qinhuai-river",
        image: "/assets/coordinates/nj-qinhuai.jpg",
        nameKey: "lmNjQinhuaiName",
        captionKey: "lmNjQinhuaiCap",
        altKey: "lmNjQinhuaiAlt",
      },
    ],
  },
  {
    id: "beijing",
    titleKey: "cityBjTitle",
    periodKey: "cityBjPeriod",
    coordsLabel: "116.39°E · 39.93°N",
    inscriptionKey: "cityBjInscription",
    noteKey: "cityBjNote",
    mapX: 305.14,
    mapY: 167.47,
    pctX: 38.142,
    pctY: 18.204,
    labelAlign: "right",
    shortLabelZh: "北京",
    shortLabelEn: "Beijing",
    landmarks: [
      {
        id: "bj-bupt",
        slug: "bupt-xitucheng-campus",
        image: "/assets/coordinates/beijing.jpg",
        nameKey: "lmBjBuptName",
        captionKey: "lmBjBuptCap",
        altKey: "cityBjAlt",
      },
      {
        id: "bj-avic",
        slug: "avic-plaza",
        image: "/assets/coordinates/bj-frost.jpg",
        nameKey: "lmBjAvicName",
        captionKey: "lmBjAvicCap",
        altKey: "lmBjAvicAlt",
      },
      {
        id: "bj-gugong",
        slug: "forbidden-city-corner-tower",
        image: "/assets/coordinates/bj-gugong.jpg",
        nameKey: "lmBjGugongName",
        captionKey: "lmBjGugongCap",
        altKey: "lmBjGugongAlt",
      },
    ],
  },
  {
    id: "suzhou",
    titleKey: "citySzTitle",
    periodKey: "citySzPeriod",
    coordsLabel: "120.62°E · 31.30°N",
    inscriptionKey: "citySzInscription",
    noteKey: "citySzNote",
    mapX: 599.52,
    mapY: 759.13,
    pctX: 74.94,
    pctY: 82.514,
    labelAlign: "bottom-left",
    shortLabelZh: "苏州",
    shortLabelEn: "Suzhou",
    landmarks: [
      {
        id: "sz-garden",
        slug: "humble-administrators-garden",
        image: "/assets/coordinates/suzhou.jpg",
        nameKey: "lmSzGardenName",
        captionKey: "lmSzGardenCap",
        altKey: "citySzAlt",
      },
      {
        id: "sz-pingjiang",
        slug: "pingjiang-road",
        image: "/assets/coordinates/sz-pingjiang.jpg",
        nameKey: "lmSzPingjiangName",
        captionKey: "lmSzPingjiangCap",
        altKey: "lmSzPingjiangAlt",
      },
      {
        id: "sz-jinjilake",
        slug: "jinji-lake",
        image: "/assets/coordinates/sz-jinjilake.jpg",
        nameKey: "lmSzJinjiName",
        captionKey: "lmSzJinjiCap",
        altKey: "lmSzJinjiAlt",
      },
    ],
  },
];
