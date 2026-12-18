export type Lang = "zh" | "en";

export const translations = {
  zh: {
    siteName: "辰小右",
    pageTitleHome: "辰小右: 全栈工程师, 构建精密可靠的 Web 与 AI 工程系统",
    pageTitleBlog: "技术博客 | 辰小右",
    pageTitleCoordinates: "人生的坐标 | 辰小右",
    pageTitleArchive: "正在前往首页 | 辰小右",
    skip: "跳到正文",

    // Navigation
    navProjects: "项目",
    navStack: "技术栈",
    navExperience: "经历",
    navBlog: "博客",
    navCoordinates: "人生坐标",
    navMenuOpen: "打开导航菜单",
    navMenuClose: "关闭导航菜单",
    themeToggleAria: "切换浅色或深色主题",
    langToggleAria: "Switch to English",
    langToggleLabel: "EN",
    cmdOpenLabel: "命令",
    cmdOpenAria: "打开命令面板 (⌘K)",
    cmdOpenAriaCtrl: "打开命令面板 (Ctrl K)",

    // Hero
    heroName: "辰小右",
    heroHeadline: "辰小右, 构建精密可靠的全栈与 AI 工程系统",
    heroLead: "全栈工程师, 现居北京, 就职于字节跳动. 专注现代 Web 应用, 自动化质量基础设施与可观测 Coding Agent 工程实践.",
    heroPrimaryCta: "查看精选项目",
    heroResumeCta: "下载简历",
    heroGithubCta: "GitHub",
    heroEmailCta: "Email",
    avatarAlt: "辰小右的头像",

    // Hero Interactive Workbench
    wbTitle: "全栈与质量防线工作台",
    wbRunRelease: "正常发布",
    wbInjectFault: "注入故障",
    wbReplay: "重播",
    wbStage1Title: "Web 与 API 层",
    wbStage1Sub: "TypeScript · 分层契约",
    wbStage2Title: "CI 质量门禁",
    wbStage2Sub: "Pytest · 阻断放行",
    wbStage3Title: "可观测巡检",
    wbStage3Sub: "Langfuse · 稳定性追踪",
    wbStatusIdle: "PR #a4f9c2 已通过全栈契约校验, CI 质量门禁与可观测巡检 · 0 告警",
    wbStatusBlocked: "PR #f8e21d 在 CI 质量门禁被拦截 · schema drift / p99 +38%",
    wbStatusFeedback: "自动回流至回归测试层 · 补充 1 条契约守卫用例并重跑",
    wbStatusRecovered: "PR #f8e21d 补齐回归用例后验证通过 · RELEASE APPROVED",

    // About
    aboutHeading: "关于我",
    aboutLead: "从高并发质量底盘出发, 走向端到端全栈交付与 AI 工程落地.",
    aboutBody1: "过去五年多在字节跳动持续打磨接口自动化框架, CI 发布前质量门禁与线上稳定性巡检体系. 长期面对复杂发布链路, 让我习惯在系统设计阶段就兼顾边界条件, 可观测性与长期可维护性.",
    aboutBody2: "近两年我将这套工程严谨性延伸至全栈 Web 应用与 AI Agent 实践: 一边用 TypeScript, Astro, React 与 Python 构建轻量快速的开发者工具, 一边从源码拆解 Coding Agent 与 RAG 评测链路.",
    aboutFocusTitle: "当前关注方向",
    aboutFocusBody: "Coding Agent 运行时与权限边界, LLM 自动化回归评测基线, 以及低延迟极简前端交互工艺.",
    aboutLocation: "北京 · UTC+8",
    aboutCoordinatesCta: "探索「人生的坐标」四城四季画卷 →",

    // Projects
    projectsHeading: "精选项目与开源",
    projectsLead: "工作中的质量基础设施与业余全栈开源, AI Agent 源码拆解实践.",
    filterAll: "全部",
    filterFullstack: "全栈与 Agent",
    filterQuality: "质量与评测",
    projectFlowHint: "点击或悬停节点查看架构阶段",
    projectStagePrefix: "阶段",
    projectRepoCta: "查看 GitHub 仓库",
    projectFeaturedLabel: "核心项目",

    // Tech Stack
    stackHeading: "技术栈与能力矩阵",
    stackLead: "围绕 Web 全栈交付, 后端自动化与 AI 可观测工程持续深耕.",
    stackAll: "全部",
    stackFrontend: "前端与界面",
    stackBackend: "后端与数据",
    stackAiQuality: "AI 与质量工程",

    // Experience
    experienceHeading: "职业与教育经历",
    experienceLead: "五年多大型互联网工程实战, 以及信息安全与通信工程学科背景.",
    expCoordLinkTitle: "前往「人生的坐标」查看该城画卷",
    expCurrentTag: "至今",

    // Blog
    blogHeading: "最新技术文章",
    blogLead: "记录全栈架构, AI Agent 源码拆解与工程效能实践.",
    blogViewAll: "全部文章",
    blogBackList: "返回博客列表",
    blogReadTimeSuffix: "分钟阅读",
    blogCategoryAll: "全部",
    blogEmpty: "当前分类下暂无文章.",
    blogPrevPost: "上一篇",
    blogNextPost: "下一篇",

    // Contact
    contactHeading: "保持联系",
    contactLead: "开放全栈技术交流, 开源项目协作与有意思的工程机会探讨.",
    contactCopyEmail: "复制邮箱",
    contactCopied: "已复制邮箱",
    contactSendEmail: "发送邮件",
    contactResume: "下载 PDF 简历",

    // Footer
    footerCopyright: "2026 © 辰小右",
    footerLegal: "页面中的第三方产品名称与图标归其各自所有者所有.",
    footerHome: "首页",
    footerBlog: "博客",
    footerCoordinates: "人生的坐标",
    footerRss: "RSS",
    footerTop: "回到顶部",

    // Command Palette
    cmdPlaceholder: "搜索命令, 页面或文章... (试试 theme, blog, coordinates)",
    cmdEmpty: "未找到匹配结果",
    cmdHint: "↑↓ 选择 · Enter 执行 · Esc 关闭",
    cmdGroupNav: "导航跳转",
    cmdGroupActions: "快捷操作",
    cmdGroupBlog: "技术文章",
    cmdGoHome: "返回首页",
    cmdGoProjects: "跳转至精选项目",
    cmdGoStack: "跳转至技术栈",
    cmdGoExperience: "跳转至职业经历",
    cmdGoBlog: "前往技术博客",
    cmdGoCoordinates: "前往人生的坐标",
    cmdToggleTheme: "切换浅色 / 深色主题",
    cmdToggleLang: "切换中英文 (ZH / EN)",
    cmdCopyEmail: "复制邮箱 (chenxiaoyou19@gmail.com)",
    cmdDownloadResume: "下载 PDF 简历",
    cmdOpenGitHub: "打开 GitHub 主页",
    cmdCopiedFeedback: "已复制",

    // Life Coordinates (/coordinates/): Preserved verbatim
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
    cityNjPeriod: "2012-2016 · 南京邮电大学",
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
    cityBjNote: "2018 年北上北京邮电大学攻读硕士, 2021 年加入字节跳动从事研发与质量工程, 把软件工程基本功打磨扎实.",
    cityBjAlt: "北京冬景手绘原画: 初雪中的北京邮电大学西门",
    lmBjBuptName: "北京邮电大学 · 西土城路校区",
    lmBjBuptCap: "雪后夕光里的西门中轴与苍松, 串联起 2018-2021 通信工程硕士时光.",
    lmBjAvicName: "中航广场 · 字节跳动",
    lmBjAvicCap: "冬日蓝调时刻与门廊暖灯, 2021 年入职至今专注质量工程与研发效能.",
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
  },
  en: {
    siteName: "Chen Xiaoyou",
    pageTitleHome: "Chen Xiaoyou: Full-Stack Engineer building reliable web & AI systems",
    pageTitleBlog: "Blog | Chen Xiaoyou",
    pageTitleCoordinates: "The Coordinates of Life | Chen Xiaoyou",
    pageTitleArchive: "Redirecting to Home | Chen Xiaoyou",
    skip: "Skip to content",

    // Navigation
    navProjects: "Projects",
    navStack: "Stack",
    navExperience: "Experience",
    navBlog: "Blog",
    navCoordinates: "Coordinates",
    navMenuOpen: "Open navigation menu",
    navMenuClose: "Close navigation menu",
    themeToggleAria: "Toggle light or dark theme",
    langToggleAria: "切换为中文",
    langToggleLabel: "中",
    cmdOpenLabel: "Menu",
    cmdOpenAria: "Open command palette (⌘K)",
    cmdOpenAriaCtrl: "Open command palette (Ctrl K)",

    // Hero
    heroName: "Chen Xiaoyou",
    heroHeadline: "Chen Xiaoyou, building precise web & AI engineering systems",
    heroLead: "Full-stack engineer based in Beijing at ByteDance. Focused on fast web apps, automated quality infrastructure, and observable Coding Agents.",
    heroPrimaryCta: "Explore projects",
    heroResumeCta: "Resume PDF",
    heroGithubCta: "GitHub",
    heroEmailCta: "Email",
    avatarAlt: "Chen Xiaoyou portrait",

    // Hero Interactive Workbench
    wbTitle: "Full-stack & quality defense pipeline",
    wbRunRelease: "Run release",
    wbInjectFault: "Inject fault",
    wbReplay: "Replay",
    wbStage1Title: "Web & API Layer",
    wbStage1Sub: "TypeScript · Typed contracts",
    wbStage2Title: "CI Quality Gate",
    wbStage2Sub: "Pytest · Merge guard",
    wbStage3Title: "Observable Patrols",
    wbStage3Sub: "Langfuse · Trace watch",
    wbStatusIdle: "PR #a4f9c2 passed contract checks, CI quality gate, and live patrols · 0 alerts",
    wbStatusBlocked: "PR #f8e21d blocked at CI quality gate · schema drift / p99 +38%",
    wbStatusFeedback: "Looping back to regression suite · +1 guard test added and re-running",
    wbStatusRecovered: "PR #f8e21d verified after guard test · RELEASE APPROVED",

    // About
    aboutHeading: "About",
    aboutLead: "Rooted in high-scale quality engineering, delivering end-to-end web and AI products.",
    aboutBody1: "Over the past five years at ByteDance, I have built API regression frameworks, enforceable CI quality gates, and production reliability patrols. Working close to release risk taught me to design for edge cases, observability, and maintainability from day one.",
    aboutBody2: "Today I carry that same discipline into full-stack web engineering and AI agent tooling: building crisp developer interfaces with TypeScript, Astro, React, and Python while dissecting Coding Agent and RAG evaluation internals.",
    aboutFocusTitle: "Current focus",
    aboutFocusBody: "Coding Agent runtimes and permission boundaries, automated LLM regression baselines, and low-latency minimalist web craft.",
    aboutLocation: "Beijing · UTC+8",
    aboutCoordinatesCta: "Explore The Coordinates of Life (4 cities across 4 seasons) →",

    // Projects
    projectsHeading: "Selected projects",
    projectsLead: "Production quality infrastructure, full-stack open-source tools, and AI agent internals.",
    filterAll: "All",
    filterFullstack: "Full-Stack & Agent",
    filterQuality: "Quality & Eval",
    projectFlowHint: "Click or hover a node to inspect each stage",
    projectStagePrefix: "Stage",
    projectRepoCta: "View on GitHub",
    projectFeaturedLabel: "Featured",

    // Tech Stack
    stackHeading: "Tech stack",
    stackLead: "Tools I rely on daily across web delivery, backend automation, and AI observability.",
    stackAll: "All",
    stackFrontend: "Frontend & UI",
    stackBackend: "Backend & Data",
    stackAiQuality: "AI & Quality",

    // Experience
    experienceHeading: "Experience & education",
    experienceLead: "Five years of engineering in production alongside degrees in communications and information security.",
    expCoordLinkTitle: "Open this city in The Coordinates of Life",
    expCurrentTag: "Present",

    // Blog
    blogHeading: "Latest writing",
    blogLead: "Notes on full-stack architecture, Coding Agent internals, and engineering reliability.",
    blogViewAll: "All posts",
    blogBackList: "Back to blog",
    blogReadTimeSuffix: "min read",
    blogCategoryAll: "All",
    blogEmpty: "No posts in this category yet.",
    blogPrevPost: "Previous",
    blogNextPost: "Next",

    // Contact
    contactHeading: "Get in touch",
    contactLead: "Open to technical conversations, open-source collaboration, and thoughtful engineering work.",
    contactCopyEmail: "Copy email",
    contactCopied: "Email copied",
    contactSendEmail: "Send email",
    contactResume: "Download PDF resume",

    // Footer
    footerCopyright: "2026 © Chen Xiaoyou",
    footerLegal: "Third-party product names and logos belong to their respective owners.",
    footerHome: "Home",
    footerBlog: "Blog",
    footerCoordinates: "Coordinates",
    footerRss: "RSS",
    footerTop: "Back to top",

    // Command Palette
    cmdPlaceholder: "Search commands, pages, or posts... (try theme, blog, coordinates)",
    cmdEmpty: "No matching results",
    cmdHint: "↑↓ navigate · Enter run · Esc close",
    cmdGroupNav: "Navigation",
    cmdGroupActions: "Quick actions",
    cmdGroupBlog: "Blog posts",
    cmdGoHome: "Go to homepage",
    cmdGoProjects: "Jump to projects",
    cmdGoStack: "Jump to tech stack",
    cmdGoExperience: "Jump to experience",
    cmdGoBlog: "Open technical blog",
    cmdGoCoordinates: "Open The Coordinates of Life",
    cmdToggleTheme: "Toggle light / dark theme",
    cmdToggleLang: "Switch Chinese / English (中 / EN)",
    cmdCopyEmail: "Copy email (chenxiaoyou19@gmail.com)",
    cmdDownloadResume: "Download PDF resume",
    cmdOpenGitHub: "Open GitHub profile",
    cmdCopiedFeedback: "Copied",

    // Life Coordinates (/coordinates/): Preserved verbatim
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
    cityNjPeriod: "2012-2016 · NJUPT",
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
    cityBjNote: "Moved north in 2018 for an M.S. at BUPT, then joined ByteDance in 2021, building the software and quality engineering craft behind this site.",
    cityBjAlt: "Hand-painted winter snow at the West Gate of BUPT in Beijing",
    lmBjBuptName: "BUPT · Xitucheng Road Campus",
    lmBjBuptCap: "Fresh snow and warm dusk light along the West Gate axis, spanning my 2018-2021 graduate years.",
    lmBjAvicName: "AVIC Plaza · ByteDance",
    lmBjAvicCap: "Winter blue hour with a warm lobby glow, where I have practiced software and quality engineering since 2021.",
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
  },
} as const;

export type TranslationKey = keyof (typeof translations)["zh"];

export function getLang(): Lang {
  if (typeof document === "undefined") return "zh";
  return document.documentElement.dataset.lang === "en" ? "en" : "zh";
}

export function tKey(lang: Lang, key: TranslationKey): string {
  return translations[lang][key];
}

export function applyLang(next: Lang, persist = true): Lang {
  if (typeof document === "undefined") return next;
  const root = document.documentElement;
  root.dataset.lang = next;
  root.lang = next === "zh" ? "zh-CN" : "en";
  if (persist) {
    try {
      localStorage.setItem("site-language", next);
    } catch {}
  }

  // Update static data-i18n elements
  document.querySelectorAll<HTMLElement>("[data-i18n-zh]").forEach((el) => {
    const val = next === "en" ? el.dataset.i18nEn : el.dataset.i18nZh;
    if (val !== undefined) el.textContent = val;
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-aria-zh]").forEach((el) => {
    const val = next === "en" ? el.dataset.i18nAriaEn : el.dataset.i18nAriaZh;
    if (val !== undefined) el.setAttribute("aria-label", val);
  });

  document.querySelectorAll<HTMLElement>("[data-i18n-title-zh]").forEach((el) => {
    const val = next === "en" ? el.dataset.i18nTitleEn : el.dataset.i18nTitleZh;
    if (val !== undefined) el.setAttribute("title", val);
  });

  const titleMeta = document.querySelector<HTMLMetaElement>('meta[name="page-title-i18n"]');
  if (titleMeta) {
    const nextTitle = next === "en" ? titleMeta.dataset.en : titleMeta.dataset.zh;
    if (nextTitle) document.title = nextTitle;
  }

  window.dispatchEvent(new CustomEvent<Lang>("site-lang-change", { detail: next }));
  return next;
}

export function toggleLang(): Lang {
  return applyLang(getLang() === "zh" ? "en" : "zh", true);
}
