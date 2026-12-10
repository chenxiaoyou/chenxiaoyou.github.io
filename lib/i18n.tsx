"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type Lang = "zh" | "en";

export const translations = {
  zh: {
    pageTitle: "辰小右：测试开发工程师，把质量风险拦在发布之前",
    archivePageTitle: "工程档案 | 辰小右",
    skip: "跳到正文",
    name: "辰小右",
    backHome: "返回首页",
    navMainAria: "主导航",
    navMobileAria: "移动端导航",
    navExperience: "背景",
    navWorks: "做过什么",
    navContact: "联系",
    menuLabel: "打开或收起菜单",
    themeToggleAria: "切换深浅主题",
    langToggleAria: "Switch to English",
    langOther: "EN",

    // Opening dossier masthead
    h1: "辰小右",
    heroRole: "字节跳动测试开发工程师，2021 年至今",
    heroHeadline: "把质量风险\n拦在发布之前",
    leadLine: "五年多专注一件事：为业务团队建设可维护的自动化框架、可执行的 CI 门禁与可追踪的稳定性巡检。",
    motto: "事缓则圆 人缓则安｜Talk is cheap. Show me the code",
    ctaResume: "下载简历",
    ctaGitHub: "GitHub",
    openArchive: "进入工程档案",
    viewWork: "查看项目",
    avatarAlt: "辰小右的头像",

    // Resume homepage
    resumeProfile: "个人简介",
    resumeExperience: "工作经历",
    resumeEducation: "教育经历",
    resumeSkills: "技术与工具",
    resumeProjects: "项目与学习",

    // Interactive quality-gate blueprint (3 real focus pillars)
    pipelineAria: "质量保障三个核心环节",
    pillarRegressionTitle: "自动化回归",
    pillarRegressionDesc: "以分层与数据驱动构建接口自动化回归体系，让日常变更在提测前完成核心链路校验。",
    pillarGateTitle: "CI 质量门禁",
    pillarGateDesc: "把自动化用例、构建报告与调度流水线收口到发布前门禁，高风险改动直接阻断放行。",
    pillarReliabilityTitle: "稳定性巡检",
    pillarReliabilityDesc: "覆盖线上关键路径的常态化巡检与异常追踪，缩短故障发现与定位链路。",
    pipelineStageLabel: "质量防线示意图",
    replayPipeline: "重播动效",

    // Background section
    backgroundH: "背景",
    backgroundLine: "一段全职工作经历，两段通信与信息安全相关学历。",
    expBdName: "字节跳动",
    expBdSub: "测试开发工程师",
    expBdValue: "2021.06 至今",
    expBuptName: "北京邮电大学",
    expBuptSub: "硕士 · 电子与通信工程",
    expBuptValue: "2018–2021",
    expNjuptName: "南京邮电大学",
    expNjuptSub: "本科 · 信息安全",
    expNjuptValue: "2012–2016",

    // Selected work section
    selectedWorkH: "做过什么",
    selectedWorkLine: "工作内的框架与评测实践，以及业余的源码拆解与学习记录。",
    filterAria: "按类型筛选作品",
    filterAll: "全部",
    filterWork: "工作实践",
    filterSide: "业余拆解",
    cardKindWork: "工作",
    cardKindSide: "业余",
    blueprintCaption: "链路结构图",
    projectRepoLink: "查看 GitHub 仓库",

    workApiTitle: "api_auto_test",
    workApiStatus: "建设中",
    workApiLine: "自建接口自动化回归框架，采用 pytest 分层与数据驱动设计。",
    workApiBody: "打通 Allure 测试报告与 Jenkins 定时及触发调度，形成一体化接口回归能力。",
    workApiNode1: "数据驱动用例层",
    workApiNode2: "Pytest 分层执行",
    workApiNode3: "Jenkins 调度",
    workApiNode4: "Allure 可视报告",

    workEvalTitle: "AI 评测实践",
    workEvalStatus: "规划中",
    workEvalLine: "用测试开发的工程方法评测 Agent。",
    workEvalBody: "先建立评测集与量化指标体系，再落地 LLM-as-judge 与版本间的效果回归。",
    workEvalNode1: "场景评测集",
    workEvalNode2: "核心指标体系",
    workEvalNode3: "LLM-as-judge",
    workEvalNode4: "版本效果回归",

    workMewcodeTitle: "mewcode 源码拆解",
    workMewcodeStatus: "学习中",
    workMewcodeLine: "从源码层面逐个拆解 Coding Agent 的核心机制。",
    workMewcodeBody: "聚焦 agent loop、工具调用与权限边界、上下文记忆及多智能体协作。",
    workMewcodeNode1: "Agent Loop",
    workMewcodeNode2: "工具与权限",
    workMewcodeNode3: "记忆管理",
    workMewcodeNode4: "多智能体协作",

    workMewhelpTitle: "mewhelp 源码拆解",
    workMewhelpStatus: "学习中",
    workMewhelpLine: "拆解 RAG 知识库助手的完整技术链路。",
    workMewhelpBody: "覆盖知识库构建与检索增强生成，并接入 Langfuse 追踪每一次检索质量。",
    workMewhelpNode1: "知识库构建",
    workMewhelpNode2: "语义检索召回",
    workMewhelpNode3: "增强生成",
    workMewhelpNode4: "Langfuse 追踪",

    chipEvalSet: "评测集",
    chipMetrics: "指标体系",
    chipRetrieval: "检索",

    // Footer
    closeH: "聊质量工程，写邮件最快",
    closeLine: "欢迎交流测试开发、自动化回归或 AI 评测实践，邮件通常当天回复。",
    copyEmail: "复制邮箱",
    copiedEmail: "已复制邮箱",
    footerLegal: "页面中的产品名称与图标归其各自所有者所有。",
    footerTop: "回到顶部",
  },
  en: {
    pageTitle: "Chen Xiaoyou: Test Development Engineer",
    archivePageTitle: "Engineering Portfolio | Chen Xiaoyou",
    skip: "Skip to content",
    name: "Chen Xiaoyou",
    backHome: "Back to home",
    navMainAria: "Main navigation",
    navMobileAria: "Mobile navigation",
    navExperience: "Background",
    navWorks: "Work",
    navContact: "Contact",
    menuLabel: "Toggle menu",
    themeToggleAria: "Toggle color theme",
    langToggleAria: "切换为中文",
    langOther: "中",

    // Opening dossier masthead
    h1: "Chen Xiaoyou",
    heroRole: "Test Development Engineer at ByteDance, since 2021",
    heroHeadline: "Keeping quality risk out of release",
    leadLine: "Five years on one craft: maintainable test frameworks, enforceable CI quality gates, and traceable reliability patrols.",
    motto: "事缓则圆 人缓则安｜Talk is cheap. Show me the code",
    ctaResume: "Download resume",
    ctaGitHub: "GitHub",
    openArchive: "View engineering portfolio",
    viewWork: "View projects",
    avatarAlt: "Chen Xiaoyou's avatar",

    // Resume homepage
    resumeProfile: "Profile",
    resumeExperience: "Experience",
    resumeEducation: "Education",
    resumeSkills: "Tools",
    resumeProjects: "Projects and studies",

    // Interactive quality-gate blueprint
    pipelineAria: "Three quality engineering pillars",
    pillarRegressionTitle: "Automated regression",
    pillarRegressionDesc: "Layered, data-driven API test suites that verify critical paths before changes reach release.",
    pillarGateTitle: "CI quality gates",
    pillarGateDesc: "Automated checks, reports, and scheduled pipelines wired into CI to block risky merges early.",
    pillarReliabilityTitle: "Reliability patrols",
    pillarReliabilityDesc: "Continuous production checks and incident tracing to catch regressions and isolate root causes fast.",
    pipelineStageLabel: "Quality defense blueprint",
    replayPipeline: "Replay animation",

    // Background section
    backgroundH: "Background",
    backgroundLine: "One full-time engineering role and two degrees in communications and information security.",
    expBdName: "ByteDance",
    expBdSub: "Test Development Engineer",
    expBdValue: "2021.06 to Present",
    expBuptName: "Beijing University of Posts and Telecommunications",
    expBuptSub: "M.S. · Electronic and Communication Engineering",
    expBuptValue: "2018–2021",
    expNjuptName: "Nanjing University of Posts and Telecommunications",
    expNjuptSub: "B.S. · Information Security",
    expNjuptValue: "2012–2016",

    // Selected work section
    selectedWorkH: "Selected work",
    selectedWorkLine: "Day-job testing frameworks and evaluation practice, plus source-code studies on the side.",
    filterAria: "Filter work by category",
    filterAll: "All",
    filterWork: "Day job",
    filterSide: "Side study",
    cardKindWork: "Day job",
    cardKindSide: "Side study",
    blueprintCaption: "Architecture flow",
    projectRepoLink: "View GitHub repository",

    workApiTitle: "api_auto_test",
    workApiStatus: "In progress",
    workApiLine: "A self-built API regression framework with layered, data-driven pytest architecture.",
    workApiBody: "Connects Allure reporting and Jenkins scheduling into a unified automated regression workflow.",
    workApiNode1: "Data-driven cases",
    workApiNode2: "Layered Pytest",
    workApiNode3: "Jenkins pipeline",
    workApiNode4: "Allure reporting",

    workEvalTitle: "AI evaluation practice",
    workEvalStatus: "Planned",
    workEvalLine: "Applying test development discipline to evaluate AI agents.",
    workEvalBody: "Starts with curated eval sets and clear metrics before adding LLM-as-judge and regression tracking.",
    workEvalNode1: "Eval datasets",
    workEvalNode2: "Metric suite",
    workEvalNode3: "LLM-as-judge",
    workEvalNode4: "Quality regression",

    workMewcodeTitle: "mewcode internals",
    workMewcodeStatus: "Learning",
    workMewcodeLine: "Dissecting the core mechanics of a Coding Agent from source code.",
    workMewcodeBody: "Covers the agent loop, tool calls and permissions, memory architecture, and multi-agent collaboration.",
    workMewcodeNode1: "Agent loop",
    workMewcodeNode2: "Tools & permissions",
    workMewcodeNode3: "Memory model",
    workMewcodeNode4: "Multi-agent team",

    workMewhelpTitle: "mewhelp internals",
    workMewhelpStatus: "Learning",
    workMewhelpLine: "Tracing the full pipeline of a RAG knowledge-base assistant.",
    workMewhelpBody: "Follows knowledge ingestion and retrieval-augmented generation, monitored end-to-end with Langfuse.",
    workMewhelpNode1: "Knowledge base",
    workMewhelpNode2: "Retrieval recall",
    workMewhelpNode3: "Grounded generation",
    workMewhelpNode4: "Langfuse traces",

    chipEvalSet: "Eval sets",
    chipMetrics: "Metrics",
    chipRetrieval: "Retrieval",

    // Footer
    closeH: "The fastest way in is email",
    closeLine: "Happy to talk quality engineering, automated regression, or AI evaluation. I usually reply the same day.",
    copyEmail: "Copy email",
    copiedEmail: "Email copied",
    footerLegal: "Product names and logos on this page belong to their owners.",
    footerTop: "Back to top",
  },
} as const;

export type TranslationKey = keyof (typeof translations)["zh"];

type SiteContextValue = {
  lang: Lang;
  t: (key: TranslationKey) => string;
  toggleLang: () => void;
};

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>("zh");

  useEffect(() => {
    try {
      const storedLang = localStorage.getItem("site-language");
      if (storedLang === "zh" || storedLang === "en") setLang(storedLang);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.documentElement.dataset.lang = lang;
    try {
      localStorage.setItem("site-language", lang);
    } catch {}
  }, [lang]);

  const toggleLang = useCallback(() => setLang((value) => (value === "zh" ? "en" : "zh")), []);
  const t = useCallback((key: TranslationKey) => translations[lang][key], [lang]);

  return (
    <SiteContext.Provider value={{ lang, t, toggleLang }}>{children}</SiteContext.Provider>
  );
}

export function useSite(): SiteContextValue {
  const context = useContext(SiteContext);
  if (!context) throw new Error("useSite must be used within SiteProvider");
  return context;
}

export function SiteTitle({ page }: { page: "home" | "archive" }) {
  const { t } = useSite();
  return <title>{t(page === "archive" ? "archivePageTitle" : "pageTitle")}</title>;
}
