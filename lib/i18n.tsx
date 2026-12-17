"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";

export type Lang = "zh" | "en";

export const translations = {
  zh: {
    pageTitle: "辰小右: 测试开发工程师, 把质量风险拦在发布之前",
    coordinatesPageTitle: "人生的坐标 | 辰小右",
    archiveRedirectTitle: "正在前往首页 | 辰小右",
    skip: "跳到正文",
    name: "辰小右",
    backResume: "返回简历",
    navCoordinates: "人生坐标",
    themeToggleAria: "切换深浅主题",
    langToggleAria: "Switch to English",
    langOther: "EN",

    // Act 1: Opening Engineering Dossier Masthead
    h1: "辰小右",
    heroRole: "字节跳动 · 测试开发工程师 · 2021.06 至今",
    heroRoleCompany: "字节跳动",
    heroRoleTitle: "测试开发工程师",
    heroRolePeriod: "2021.06 至今",
    leadLine: "五年多专注一件事: 为业务团队建设可维护的自动化框架, 可执行的 CI 门禁与可追踪的稳定性巡检.",
    ctaResume: "下载简历",
    ctaGitHub: "GitHub",
    avatarAlt: "辰小右的头像",

    // Act 1B: Quality Defense Workbench
    workbenchHeading: "把质量风险拦在发布之前",
    wbDemoBadge: "演示数据",
    pipelineAria: "质量防线三个核心环节",
    replayPipeline: "重播信号",
    wbSimRelease: "正常发布",
    wbSimFault: "注入故障",
    wbStatusReleasePass: "PR #a4f9c2 通过全部 3 道防线 · 0 告警 · RELEASE APPROVED",
    wbStatusFaultBlocked: "PR #f8e21d 在 CI 质量门禁被拦截 · schema drift / p99 +38%",
    wbStatusFaultFeedback: "风险回流至自动化回归 · 新增 1 条回归用例并重跑",
    wbStatusFaultRecovered: "PR #f8e21d 补齐回归用例后绿灯放行 · PATCHED & VERIFIED",
    cmdOpenAria: "打开命令面板 (⌘K)",
    cmdOpenAriaCtrl: "打开命令面板 (Ctrl K)",
    cmdPlaceholder: "输入命令或搜索... (试试 pytest)",
    cmdEmpty: "未找到匹配命令",
    cmdHint: "↑↓ 选择 · Enter 执行 · Esc 关闭",
    cmdGoCoordinates: "前往 人生的坐标",
    cmdDownloadResume: "下载 PDF 简历",
    cmdCopyEmail: "复制邮箱 (chenxiaoyou19@gmail.com)",
    cmdCopied: "已复制",
    cmdOpenGitHub: "打开 GitHub 主页",
    cmdInjectFault: "演练 CI 故障注入",
    cmdToggleTheme: "切换深浅主题",
    cmdToggleLang: "切换中英文",
    cmdRunCheck: "run resume-check (pytest 体检)",
    bpNodeHint: "悬停或点击节点查看链路阶段",
    bpStagePrefix: "阶段",
    expCoordLinkTitle: "前往人生的坐标查看该城画卷",
    pillarRegressionTitle: "自动化回归",
    pillarRegressionSub: "分层 · 数据驱动",
    pillarRegressionDesc: "以分层与数据驱动构建接口自动化回归体系, 让日常变更在提测前完成核心链路校验.",
    pillarGateTitle: "CI 质量门禁",
    pillarGateSub: "报告 · 阻断放行",
    pillarGateDesc: "把自动化用例, 构建报告与调度流水线收口到发布前门禁, 高风险改动直接阻断放行.",
    pillarReliabilityTitle: "稳定性巡检",
    pillarReliabilitySub: "巡检 · 异常追踪",
    pillarReliabilityDesc: "覆盖线上关键路径的常态化巡检与异常追踪, 缩短故障发现与定位链路.",

    // Act 2: Selected Work
    selectedWorkH: "做过什么",
    selectedWorkLine: "工作内的框架与评测实践, 以及业余的源码拆解与学习记录.",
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
    workApiLine: "自建接口自动化回归框架, 采用 pytest 分层与数据驱动设计.",
    workApiBody: "打通 Allure 测试报告与 Jenkins 定时及触发调度, 形成一体化接口回归能力.",
    workApiNode1: "数据驱动用例层",
    workApiNode2: "Pytest 分层执行",
    workApiNode3: "Jenkins 调度",
    workApiNode4: "Allure 可视报告",

    workEvalTitle: "AI 评测实践",
    workEvalStatus: "规划中",
    workEvalLine: "用测试开发的工程方法评测 Agent.",
    workEvalBody: "先建立评测集与量化指标体系, 再落地 LLM-as-judge 与版本间的效果回归.",
    workEvalNode1: "场景评测集",
    workEvalNode2: "核心指标体系",
    workEvalNode3: "LLM-as-judge",
    workEvalNode4: "版本效果回归",

    workMewcodeTitle: "mewcode 源码拆解",
    workMewcodeStatus: "学习中",
    workMewcodeLine: "从源码层面逐个拆解 Coding Agent 的核心机制.",
    workMewcodeBody: "聚焦 agent loop, 工具调用与权限边界, 上下文记忆及多智能体协作.",
    workMewcodeNode1: "Agent Loop",
    workMewcodeNode2: "工具与权限",
    workMewcodeNode3: "记忆管理",
    workMewcodeNode4: "多智能体协作",

    workMewhelpTitle: "mewhelp 源码拆解",
    workMewhelpStatus: "学习中",
    workMewhelpLine: "拆解 RAG 知识库助手的完整技术链路.",
    workMewhelpBody: "覆盖知识库构建与检索增强生成, 并接入 Langfuse 追踪每一次检索质量.",
    workMewhelpNode1: "知识库构建",
    workMewhelpNode2: "语义检索召回",
    workMewhelpNode3: "增强生成",
    workMewhelpNode4: "Langfuse 追踪",

    chipEvalSet: "评测集",
    chipMetrics: "指标体系",
    chipRetrieval: "检索",

    // Act 3: Background & Career Ledger
    backgroundH: "背景与履历",
    backgroundLine: "一段全职测试开发经历, 两段通信与信息安全学历.",
    expBdName: "字节跳动",
    expBdSub: "测试开发工程师",
    expBdValue: "2021.06 至今",
    expBuptName: "北京邮电大学",
    expBuptSub: "硕士 · 电子与通信工程",
    expBuptValue: "2018–2021",
    expNjuptName: "南京邮电大学",
    expNjuptSub: "本科 · 信息安全",
    expNjuptValue: "2012–2016",

    // Life Coordinates (/coordinates/)
    coordHeading: "人生的坐标",
    coordLead: "四座城市, 四季光影. 点击地图上的城市坐标, 切换对应的城市地标与手绘原画.",
    coordMapTitle: "四城坐标地图",
    coordMapHint: "点击地图标记切换城市",
    coordPlay: "播放旅程",
    coordPause: "暂停巡航",
    coordNextCity: "下一城",
    coordTourProgress: "旅程进度",
    coordExpandAria: "全屏欣赏当前原画",
    coordLightboxClose: "关闭灯箱",
    coordLightboxPrev: "上一幅原画",
    coordLightboxNext: "下一幅原画",
    coordMapSource: "地貌底图基于 Natural Earth 与 Mapzen 公开数据绘制",
    coordMapAria: "中国东部四城坐标交互地图",
    coordLandmarksAria: "切换当前城市的具体地标",
    coordFilmTitle: "<人生的坐标 · 我们过得很好>",
    coordFilmMeta: "小时候画在纸上的家, 后来有了灯光.",
    coordPosterAlt: "<人生的坐标>主视觉原画: 夏日金鸡湖畔与东方之门",

    cityYzTab: "扬州 · 春",
    cityYzTitle: "扬州 · 春",
    cityYzPeriod: "起点 · 江南春景",
    cityYzInscription: "那时, 世界只有放学回家的那条路.",
    cityYzNote: "故事从江南春天开始, 教室窗外飞出的纸飞机带着童年的问句向远方出发.",
    cityYzAlt: "扬州春景手绘原画: 瘦西湖五亭桥, 白塔与桃花柳岸",
    lmYzWutingName: "瘦西湖 · 五亭桥与白塔",
    lmYzWutingCap: "早春雨后薄雾升起, 桃花斜出岸边, 五亭桥与白塔倒映在清浅湖面.",
    lmYzWenchangName: "文昌阁",
    lmYzWenchangCap: "春日下午放学经过的街心三层阁楼, 树影与新叶落在宁静路面.",
    lmYzWenchangAlt: "扬州春景手绘原画: 树影环绕的文昌阁午后",
    lmYzRapeseedName: "江南油菜花田",
    lmYzRapeseedCap: "纸飞机掠过水乡河渠与盛开的金色花田, 带着少年的问题飞向远方.",
    lmYzRapeseedAlt: "扬州春景手绘原画: 水乡河渠与金色油菜花田",

    cityNjTab: "南京 · 秋",
    cityNjTitle: "南京 · 秋",
    cityNjPeriod: "2012–2016 · 南京邮电大学",
    cityNjInscription: "风吹起书页, 也吹远了少年.",
    cityNjNote: "在南京邮电大学攻读信息安全本科, 金黄银杏道与图书馆书页记录了第一次独立远行.",
    cityNjAlt: "南京秋景手绘原画: 南京邮电大学校门与金黄银杏",
    lmNjNjuptName: "南京邮电大学 · 仙林校区",
    lmNjNjuptCap: "深秋银杏染黄仙林正门与圆楼, 四年信息安全本科的起点与日常.",
    lmNjWallName: "明城墙 · 鸡鸣寺 · 紫峰大厦",
    lmNjWallCap: "从梧桐叶间的台城远望药师佛塔与现代天际线, 古今同框的南京秋色.",
    lmNjWallAlt: "南京秋景手绘原画: 明城墙, 鸡鸣寺与紫峰大厦",
    lmNjQinhuaiName: "夫子庙 · 秦淮河",
    lmNjQinhuaiCap: "晴朗秋日下午的画舫静泊岸边, 枫叶影子落在素红墙面与碧蓝水面.",
    lmNjQinhuaiAlt: "南京秋景手绘原画: 秋日晴空下的夫子庙秦淮河",

    cityBjTab: "北京 · 冬",
    cityBjTitle: "北京 · 冬",
    cityBjPeriod: "2018 至今 · 北邮与字节跳动",
    cityBjInscription: "两个邮字之间, 隔着一段青春.",
    cityBjNote: "2018 年北上北京邮电大学攻读硕士, 2021 年加入字节跳动从事测试开发, 把质量工程基本功打磨扎实.",
    cityBjAlt: "北京冬景手绘原画: 初雪中的北京邮电大学西门",
    lmBjBuptName: "北京邮电大学 · 西土城路校区",
    lmBjBuptCap: "雪后夕光里的西门中轴与苍松, 串联起 2018–2021 通信工程硕士时光.",
    lmBjAvicName: "中航广场 · 字节跳动",
    lmBjAvicCap: "冬日蓝调时刻与门廊暖灯, 2021 年入职至今专注测试开发与质量工程.",
    lmBjAvicAlt: "北京冬景手绘原画: 初雪中的字节跳动中航广场门廊",
    lmBjGugongName: "故宫角楼 · 筒子河",
    lmBjGugongCap: "晨雪初停, 暖橘柿枝映着朱红宫墙与琉璃飞檐, 清冽安静的京城冬晨.",
    lmBjGugongAlt: "北京冬景手绘原画: 冬雪初晴的故宫角楼与筒子河",

    citySzTab: "苏州 · 夏",
    citySzTitle: "苏州 · 夏",
    citySzPeriod: "江南夏景 · 心之归处",
    citySzInscription: "小时候画在纸上的家, 后来有了灯光.",
    citySzNote: "走过北上求学与工作的几座城, 心里始终留着江南的夏日长风与荷塘波光, 把向往的远方慢慢过成日常.",
    citySzAlt: "苏州夏景手绘原画: 拙政园小飞虹与荷塘圆窗",
    lmSzGardenName: "拙政园 · 小飞虹",
    lmSzGardenCap: "透过园中圆窗望见一池荷花与朱漆廊桥, 初夏清风里有了回家的松弛感.",
    lmSzPingjiangName: "平江路",
    lmSzPingjiangCap: "粉墙黛瓦, 青石拱桥与河埠轻舟, 沿着老城水巷漫步的夏日午后.",
    lmSzPingjiangAlt: "苏州夏景手绘原画: 柳荫水巷与石拱桥交织的平江路",
    lmSzJinjiName: "金鸡湖 · 东方之门",
    lmSzJinjiCap: "盛夏傍晚的湖风, 碧绿荷叶与远方天际线, 四城坐标在这里汇合成新起点.",
    lmSzJinjiAlt: "苏州夏景手绘原画: 夏日傍晚的金鸡湖荷塘与东方之门",

    // Act 5: Footer
    footerResume: "个人简历",
    footerLegal: "页面中的产品名称与图标归其各自所有者所有.",
    footerTop: "回到顶部",

    // Legacy /archive/ redirect
    archiveMovedHeading: "工程档案已整合至首页",
    archiveMovedDesc: "正在为你自动跳转至统一主页, 若未跳转请直接点击下方入口.",
    archiveMovedCta: "前往首页",
  },
  en: {
    pageTitle: "Chen Xiaoyou: Test Development Engineer",
    coordinatesPageTitle: "The Coordinates of Life | Chen Xiaoyou",
    archiveRedirectTitle: "Redirecting to Home | Chen Xiaoyou",
    skip: "Skip to content",
    name: "Chen Xiaoyou",
    backResume: "Back to resume",
    navCoordinates: "Coordinates",
    themeToggleAria: "Toggle color theme",
    langToggleAria: "切换为中文",
    langOther: "中",

    // Act 1: Opening Engineering Dossier Masthead
    h1: "Chen Xiaoyou",
    heroRole: "Test Development Engineer at ByteDance · 2021.06 to Present",
    heroRoleCompany: "ByteDance",
    heroRoleTitle: "Test Development Engineer",
    heroRolePeriod: "2021.06 to Present",
    leadLine: "Five years on one craft: maintainable test frameworks, enforceable CI quality gates, and traceable reliability patrols.",
    ctaResume: "Download resume",
    ctaGitHub: "GitHub",
    avatarAlt: "Chen Xiaoyou portrait",

    // Act 1B: Quality Defense Workbench
    workbenchHeading: "Keeping quality risk out of release",
    wbDemoBadge: "Simulated",
    pipelineAria: "Three quality engineering stages",
    replayPipeline: "Replay signal",
    wbSimRelease: "Run release",
    wbSimFault: "Inject fault",
    wbStatusReleasePass: "PR #a4f9c2 passed all 3 stages · 0 alerts · RELEASE APPROVED",
    wbStatusFaultBlocked: "PR #f8e21d blocked at CI gate · schema drift / p99 +38%",
    wbStatusFaultFeedback: "Looping back to regression · +1 guard case added, re-running",
    wbStatusFaultRecovered: "PR #f8e21d verified after guard case · PATCHED & VERIFIED",
    cmdOpenAria: "Open command palette (⌘K)",
    cmdOpenAriaCtrl: "Open command palette (Ctrl K)",
    cmdPlaceholder: "Type a command or search... (try pytest)",
    cmdEmpty: "No matching commands",
    cmdHint: "↑↓ navigate · Enter run · Esc close",
    cmdGoCoordinates: "Open The Coordinates of Life",
    cmdDownloadResume: "Download PDF resume",
    cmdCopyEmail: "Copy email (chenxiaoyou19@gmail.com)",
    cmdCopied: "Copied",
    cmdOpenGitHub: "Open GitHub profile",
    cmdInjectFault: "Simulate CI fault injection",
    cmdToggleTheme: "Toggle light / dark theme",
    cmdToggleLang: "Switch Chinese / English",
    cmdRunCheck: "run resume-check (pytest suite)",
    bpNodeHint: "Hover or click a node to inspect stage flow",
    bpStagePrefix: "Stage",
    expCoordLinkTitle: "Open this city in The Coordinates of Life",
    pillarRegressionTitle: "Auto regression",
    pillarRegressionSub: "Layered · Data-driven",
    pillarRegressionDesc: "Layered, data-driven API test suites that verify critical paths before changes reach release.",
    pillarGateTitle: "CI quality gates",
    pillarGateSub: "Reports · Merge guard",
    pillarGateDesc: "Automated checks, reports, and scheduled pipelines wired into CI to block risky merges early.",
    pillarReliabilityTitle: "Reliability patrols",
    pillarReliabilitySub: "Patrols · Root cause",
    pillarReliabilityDesc: "Continuous production checks and incident tracing to catch regressions and isolate root causes fast.",

    // Act 2: Selected Work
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

    // Act 3: Background & Career Ledger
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

    // Life Coordinates (/coordinates/)
    coordHeading: "The Coordinates of Life",
    coordLead: "Four cities across four seasons. Click any city coordinate on the map to explore its painted landmarks.",
    coordMapTitle: "Route map",
    coordMapHint: "Click a city pin to switch landmarks",
    coordPlay: "Play journey",
    coordPause: "Pause tour",
    coordNextCity: "Next city",
    coordTourProgress: "Tour progress",
    coordExpandAria: "Open artwork in fullscreen lightbox",
    coordLightboxClose: "Close lightbox",
    coordLightboxPrev: "Previous artwork",
    coordLightboxNext: "Next artwork",
    coordMapSource: "Terrain & coastlines rendered from Natural Earth and Mapzen public elevation data",
    coordMapAria: "Interactive map of Eastern China showing Yangzhou, Nanjing, Beijing, and Suzhou",
    coordLandmarksAria: "Select a landmark in the active city",
    coordFilmTitle: "The Coordinates of Life: We Are Doing Well",
    coordFilmMeta: "The home I drew as a child finally lit up.",
    coordPosterAlt: "Key artwork for The Coordinates of Life overlooking Jinji Lake in summer",

    cityYzTab: "Yangzhou · Spring",
    cityYzTitle: "Yangzhou · Spring",
    cityYzPeriod: "Origin · Jiangnan spring",
    cityYzInscription: "Back then, the whole world was the way home from school.",
    cityYzNote: "Where the route began in a Jiangnan spring. A paper plane left a classroom window carrying childhood questions into the distance.",
    cityYzAlt: "Hand-painted spring scene of Slender West Lake and Five Pavilion Bridge in Yangzhou",
    lmYzWutingName: "Slender West Lake · Five Pavilion Bridge & White Pagoda",
    lmYzWutingCap: "Morning mist after spring rain with arching peach blossoms and golden pavilion roofs over still water.",
    lmYzWenchangName: "Wenchang Pavilion",
    lmYzWenchangCap: "The octagonal three-tier pavilion on the way home from school, framed by spring foliage and dappled street shadows.",
    lmYzWenchangAlt: "Hand-painted spring afternoon at Wenchang Pavilion in Yangzhou",
    lmYzRapeseedName: "Spring Rapeseed Fields",
    lmYzRapeseedCap: "A paper plane gliding over flat Jiangnan canals and bright yellow rapeseed fields toward the horizon.",
    lmYzRapeseedAlt: "Hand-painted spring rapeseed fields and canals outside Yangzhou",

    cityNjTab: "Nanjing · Autumn",
    cityNjTitle: "Nanjing · Autumn",
    cityNjPeriod: "2012–2016 · NJUPT",
    cityNjInscription: "The wind turned the pages and carried me onward.",
    cityNjNote: "B.S. in Information Security at NJUPT, where ginkgo avenues and library notebooks marked the first chapter away from home.",
    cityNjAlt: "Hand-painted autumn gate of NJUPT surrounded by golden ginkgo trees",
    lmNjNjuptName: "NJUPT · Xianlin Campus",
    lmNjNjuptCap: "Golden ginkgo trees lining the Xianlin main gate, marking four years studying Information Security.",
    lmNjWallName: "Ming City Wall · Jiming Temple · Zifeng Tower",
    lmNjWallCap: "Plane-tree autumn leaves framing the ancient ochre pagoda and modern skyline across the old city wall.",
    lmNjWallAlt: "Hand-painted autumn view of Ming City Wall, Jiming Temple, and Zifeng Tower",
    lmNjQinhuaiName: "Confucius Temple · Qinhuai River",
    lmNjQinhuaiCap: "A clear autumn afternoon by the Qinhuai canal, maple shadows resting on weathered red plaster and blue water.",
    lmNjQinhuaiAlt: "Hand-painted sunny autumn afternoon on the Qinhuai River in Nanjing",

    cityBjTab: "Beijing · Winter",
    cityBjTitle: "Beijing · Winter",
    cityBjPeriod: "2018 to Present · BUPT & ByteDance",
    cityBjInscription: "Between two schools, a whole chapter of youth.",
    cityBjNote: "Moved north in 2018 for an M.S. at BUPT, then joined ByteDance as a Test Development Engineer in 2021, building the engineering craft behind this dossier.",
    cityBjAlt: "Hand-painted winter snow at the West Gate of BUPT in Beijing",
    lmBjBuptName: "BUPT · Xitucheng Road Campus",
    lmBjBuptCap: "Fresh snow and warm dusk light along the West Gate axis, spanning my 2018–2021 graduate years.",
    lmBjAvicName: "AVIC Plaza · ByteDance",
    lmBjAvicCap: "Winter blue hour with a warm lobby glow, where I have practiced test development since 2021.",
    lmBjAvicAlt: "Hand-painted snowy blue hour outside ByteDance AVIC Plaza in Beijing",
    lmBjGugongName: "Forbidden City · Corner Tower & Moat",
    lmBjGugongCap: "Fresh snow on glazed eaves and vermilion walls mirrored in the quiet moat at winter dawn.",
    lmBjGugongAlt: "Hand-painted winter dawn at the Forbidden City Corner Tower and moat",

    citySzTab: "Suzhou · Summer",
    citySzTitle: "Suzhou · Summer",
    citySzPeriod: "Jiangnan summer · Compass of home",
    citySzInscription: "The home I drew as a child finally lit up.",
    citySzNote: "After years across northern and southern cities, summer light over quiet Suzhou water remains the compass of home.",
    citySzAlt: "Hand-painted summer view through a round garden window in Suzhou",
    lmSzGardenName: "Humble Administrator's Garden · Little Flying Rainbow",
    lmSzGardenCap: "Looking through a round moon window onto jade lotus water and the covered footbridge in early summer.",
    lmSzPingjiangName: "Pingjiang Road",
    lmSzPingjiangCap: "Whitewashed walls, willow shade, stone footbridges, and moored wooden boats along a quiet canal street.",
    lmSzPingjiangAlt: "Hand-painted summer afternoon along Pingjiang Road canal in Suzhou",
    lmSzJinjiName: "Jinji Lake · Gate of the Orient",
    lmSzJinjiCap: "Summer lake breeze, emerald lotus leaves, and the distant skyline where four cities meet a new beginning.",
    lmSzJinjiAlt: "Hand-painted summer late afternoon over Jinji Lake and Gate of the Orient",

    // Act 5: Footer
    footerResume: "Resume",
    footerLegal: "Product names and logos on this page belong to their owners.",
    footerTop: "Back to top",

    // Legacy /archive/ redirect
    archiveMovedHeading: "The engineering portfolio now lives on the homepage",
    archiveMovedDesc: "Redirecting you to the unified homepage. Use the button below if you are not redirected automatically.",
    archiveMovedCta: "Go to homepage",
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
      if (storedLang === "zh" || storedLang === "en") {
        setLang(storedLang);
      } else if (typeof navigator !== "undefined") {
        const browserLang = (navigator.language || "").toLowerCase();
        if (browserLang && !browserLang.startsWith("zh")) {
          setLang("en");
        }
      }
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

export function SiteTitle({ page }: { page: "home" | "coordinates" | "archive" }) {
  const { t } = useSite();
  const key =
    page === "coordinates"
      ? "coordinatesPageTitle"
      : page === "archive"
        ? "archiveRedirectTitle"
        : "pageTitle";
  return <title>{t(key)}</title>;
}
