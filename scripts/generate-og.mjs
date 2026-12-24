import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join, parse } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = fileURLToPath(new URL("..", import.meta.url));
const blogDir = join(root, "src/content/blog");
const outDir = join(root, "public/assets/og");

mkdirSync(outDir, { recursive: true });

function escapeXml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function charWidth(ch) {
  const code = ch.codePointAt(0) ?? 0;
  // CJK & fullwidth characters
  if (
    (code >= 0x2e80 && code <= 0x9fff) ||
    (code >= 0xac00 && code <= 0xd7af) ||
    (code >= 0xf900 && code <= 0xfaff) ||
    (code >= 0xff00 && code <= 0xff60)
  ) {
    return 1.85;
  }
  if (ch >= "A" && ch <= "Z") return 1.12;
  if (ch === "i" || ch === "l" || ch === "I" || ch === " " || ch === "." || ch === "," || ch === ":") {
    return 0.52;
  }
  return 0.92;
}

function measureText(text) {
  let width = 0;
  for (const ch of text) width += charWidth(ch);
  return width;
}

function wrapLines(text, maxUnits, maxLines) {
  const normalized = String(text).replace(/\s+/g, " ").trim();
  const isMostlyLatin = !/[\u4e00-\u9fff]/.test(normalized);
  const tokens = isMostlyLatin ? normalized.split(" ") : Array.from(normalized);
  const joiner = isMostlyLatin ? " " : "";
  const lines = [];
  let current = "";

  for (const token of tokens) {
    const candidate = current ? `${current}${joiner}${token}` : token;
    if (measureText(candidate) <= maxUnits || !current) {
      current = candidate;
    } else {
      lines.push(current);
      if (lines.length === maxLines) {
        lines[maxLines - 1] = truncateToWidth(lines[maxLines - 1], maxUnits - 1.5) + "…";
        return lines;
      }
      current = token;
    }
  }
  if (current) {
    if (lines.length < maxLines) {
      lines.push(current);
    } else {
      lines[maxLines - 1] = truncateToWidth(lines[maxLines - 1], maxUnits - 1.5) + "…";
    }
  }
  return lines;
}

function truncateToWidth(text, maxUnits) {
  let out = "";
  let w = 0;
  for (const ch of text) {
    const cw = charWidth(ch);
    if (w + cw > maxUnits) break;
    out += ch;
    w += cw;
  }
  return out.replace(/[\s,.;:，。；：]+$/, "");
}

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const m = line.match(/^([A-Za-z0-9_]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let val = m[2].trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    data[key] = val;
  }
  return data;
}

function renderCardSvg({ badge, category, title, description, meta }) {
  const titleLines = wrapLines(title, 34, 3);
  const descLines = wrapLines(description, 62, 2);

  const fontStack = "PingFang SC, Hiragino Sans GB, Inter, -apple-system, BlinkMacSystemFont, sans-serif";
  const monoStack = "Fira Code, SF Mono, Menlo, monospace";

  const titleStartY = titleLines.length >= 3 ? 228 : titleLines.length === 2 ? 248 : 272;
  const titleLineHeight = 64;
  const descStartY = titleStartY + (titleLines.length - 1) * titleLineHeight + 58;

  const gridLines = [];
  for (let x = 48; x < 1200; x += 48) {
    gridLines.push(`<line x1="${x}" y1="0" x2="${x}" y2="630" stroke="rgba(255,255,255,0.032)" stroke-width="1"/>`);
  }
  for (let y = 48; y < 630; y += 48) {
    gridLines.push(`<line x1="0" y1="${y}" x2="1200" y2="${y}" stroke="rgba(255,255,255,0.032)" stroke-width="1"/>`);
  }

  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="96" y="${titleStartY + idx * titleLineHeight}" fill="#f7f8f8" font-family="${fontStack}" font-size="48" font-weight="600" letter-spacing="-1">${escapeXml(line)}</text>`
    )
    .join("\n  ");

  const descSvg = descLines
    .map(
      (line, idx) =>
        `<text x="96" y="${descStartY + idx * 36}" fill="#989fa9" font-family="${fontStack}" font-size="23" font-weight="400">${escapeXml(line)}</text>`
    )
    .join("\n  ");

  return `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="18%" cy="0%" r="70%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.18"/>
      <stop offset="65%" stop-color="#38bdf8" stop-opacity="0.02"/>
      <stop offset="100%" stop-color="#08090a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="accentLine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.85"/>
      <stop offset="55%" stop-color="#38bdf8" stop-opacity="0.18"/>
      <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="#08090a"/>
  ${gridLines.join("\n  ")}
  <rect width="1200" height="630" fill="url(#glow)"/>

  <rect x="44" y="44" width="1112" height="542" rx="22" fill="#101215" fill-opacity="0.92" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
  <rect x="44" y="44" width="1112" height="2" rx="1" fill="url(#accentLine)"/>

  <!-- Top Brand Row -->
  <rect x="96" y="94" width="38" height="38" rx="9" fill="#0d0f12" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
  <g transform="translate(100 98) scale(1.25)">
    <path d="M16.6 7.8a6.2 6.2 0 1 0 0 8.4" stroke="#f7f8f8" stroke-width="2.15" stroke-linecap="round" fill="none"/>
    <path d="M12.4 7.8v1.5M12.4 14.7v1.5M15.8 12h1.6" stroke="#f7f8f8" stroke-width="1.25" stroke-linecap="round" opacity="0.45"/>
    <circle cx="12.4" cy="12" r="1.75" fill="#38bdf8"/>
  </g>
  <text x="150" y="120" fill="#f7f8f8" font-family="${monoStack}" font-size="20" font-weight="500">${escapeXml(badge)}</text>
  <text x="1104" y="120" text-anchor="end" fill="#38bdf8" font-family="${monoStack}" font-size="19" font-weight="500">${escapeXml(category)}</text>

  <line x1="96" y1="158" x2="1104" y2="158" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>

  <!-- Main Content -->
  ${titleSvg}
  ${descSvg}

  <!-- Footer Metadata -->
  <line x1="96" y1="504" x2="1104" y2="504" stroke="rgba(255,255,255,0.08)" stroke-width="1"/>
  <text x="96" y="544" fill="#9098a6" font-family="${fontStack}" font-size="20" font-weight="500">${escapeXml(meta)}</text>
  <text x="1104" y="544" text-anchor="end" fill="#38bdf8" font-family="${monoStack}" font-size="18" font-weight="500">www.chenxiaoyou.com</text>
</svg>`;
}

async function writeCard(filename, spec) {
  const svg = renderCardSvg(spec);
  const outPath = join(outDir, filename);
  await sharp(Buffer.from(svg)).png({ compressionLevel: 9 }).toFile(outPath);
  console.log(`Generated public/assets/og/${filename}`);
}

async function writeCoordinatesCard(filename, { badge, category, title, description, route, meta }) {
  const fontStack = "PingFang SC, Hiragino Sans GB, Inter, -apple-system, BlinkMacSystemFont, sans-serif";
  const monoStack = "Fira Code, SF Mono, Menlo, monospace";
  const posterPath = join(root, "public/assets/coordinates/poster.jpg");
  const baseBuffer = await sharp(posterPath)
    .resize(1200, 630, { fit: "cover", position: "center" })
    .toBuffer();

  const overlaySvg = `<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0c1012" stop-opacity="0.72"/>
      <stop offset="48%" stop-color="#0c1012" stop-opacity="0.46"/>
      <stop offset="100%" stop-color="#0c1012" stop-opacity="0.9"/>
    </linearGradient>
    <linearGradient id="emeraldLine" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#34d399" stop-opacity="0.9"/>
      <stop offset="65%" stop-color="#34d399" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#34d399" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="1200" height="630" fill="url(#scrim)"/>
  <rect x="40" y="40" width="1120" height="550" rx="20" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1"/>
  <rect x="40" y="40" width="1120" height="2" rx="1" fill="url(#emeraldLine)"/>
  <rect x="84" y="80" width="36" height="36" rx="9" fill="#0c1012" stroke="rgba(255,255,255,0.2)" stroke-width="1"/>
  <g transform="translate(87 83) scale(1.25)">
    <path d="M16.6 7.8a6.2 6.2 0 1 0 0 8.4" stroke="#eef2f0" stroke-width="2.15" stroke-linecap="round" fill="none"/>
    <path d="M12.4 7.8v1.5M12.4 14.7v1.5M15.8 12h1.6" stroke="#eef2f0" stroke-width="1.25" stroke-linecap="round" opacity="0.45"/>
    <circle cx="12.4" cy="12" r="1.75" fill="#34d399"/>
  </g>
  <text x="134" y="105" fill="#eef2f0" font-family="${monoStack}" font-size="19" font-weight="500">${escapeXml(badge)}</text>
  <text x="1116" y="105" text-anchor="end" fill="#4ade9f" font-family="${monoStack}" font-size="18" font-weight="500">${escapeXml(category)}</text>
  <text x="84" y="428" fill="#ffffff" font-family="${fontStack}" font-size="52" font-weight="600" letter-spacing="-1">${escapeXml(title)}</text>
  <text x="84" y="474" fill="#d5dfdc" font-family="${fontStack}" font-size="24" font-weight="400">${escapeXml(description)}</text>
  <line x1="84" y1="504" x2="1116" y2="504" stroke="rgba(255,255,255,0.16)" stroke-width="1"/>
  <text x="84" y="544" fill="#4ade9f" font-family="${monoStack}" font-size="19" font-weight="500">${escapeXml(route)}</text>
  <text x="1116" y="544" text-anchor="end" fill="#c7d3cf" font-family="${fontStack}" font-size="19" font-weight="500">${escapeXml(meta)}</text>
</svg>`;

  const outPath = join(outDir, filename);
  await sharp(baseBuffer)
    .composite([{ input: Buffer.from(overlaySvg), width: 1200, height: 630 }])
    .jpeg({ quality: 82, mozjpeg: true, progressive: true })
    .toFile(outPath);
  console.log(`Generated public/assets/og/${filename}`);
}

const staticCards = [
  {
    file: "home-zh.png",
    spec: {
      badge: "chenxiaoyou.com",
      category: "Portfolio",
      title: "辰小右, 构建精密可靠的全栈与 AI 工程系统",
      description: "字节跳动全栈工程师, 专注现代 Web 应用, 自动化质量基础设施与可观测 Coding Agent 工程实践.",
      meta: "辰小右 · 北京 · 全栈与质量工程",
    },
  },
  {
    file: "home-en.png",
    spec: {
      badge: "chenxiaoyou.com/en",
      category: "Portfolio",
      title: "Chen Xiaoyou, building reliable web & AI systems",
      description: "Full-stack engineer at ByteDance focused on fast web apps, automated quality infrastructure, and observable Coding Agents.",
      meta: "Chen Xiaoyou · Beijing · Full-Stack & Quality Engineering",
    },
  },
  {
    file: "blog-zh.png",
    spec: {
      badge: "chenxiaoyou.com/blog",
      category: "Writing",
      title: "最新技术文章与开发笔记",
      description: "记录全栈架构, AI Agent 源码拆解, CI 质量门禁与工程效能实践.",
      meta: "辰小右 · 技术博客",
    },
  },
  {
    file: "blog-en.png",
    spec: {
      badge: "chenxiaoyou.com/en/blog",
      category: "Writing",
      title: "Technical writing & engineering notes",
      description: "Notes on full-stack architecture, Coding Agent internals, CI quality gates, and engineering reliability.",
      meta: "Chen Xiaoyou · Blog",
    },
  },
  {
    file: "uses-zh.png",
    spec: {
      badge: "chenxiaoyou.com/uses",
      category: "Uses",
      title: "工具与工作流",
      description: "日常全栈开发, AI 工程观测, 质量自动化以及本站的技术栈构成.",
      meta: "辰小右 · 工具清单",
    },
  },
  {
    file: "uses-en.png",
    spec: {
      badge: "chenxiaoyou.com/en/uses",
      category: "Uses",
      title: "Tools & workflow",
      description: "The languages, observability tools, quality gates, and static web stack behind my daily work.",
      meta: "Chen Xiaoyou · Uses",
    },
  },
  {
    file: "project-mewcode-zh.png",
    spec: {
      badge: "chenxiaoyou.com/projects",
      category: "Case Study",
      title: "mewcode · Coding Agent 源码拆解与运行时",
      description: "聚焦 Agent Loop, 工具调用与权限边界, 上下文记忆压缩以及多智能体协作链路.",
      meta: "辰小右 · 项目案例",
    },
  },
  {
    file: "project-mewcode-en.png",
    spec: {
      badge: "chenxiaoyou.com/en/projects",
      category: "Case Study",
      title: "mewcode: Coding Agent internals & runtime",
      description: "Bounded agent loop, tool guards, context compaction, and isolated multi-agent delegation.",
      meta: "Chen Xiaoyou · Case Study",
    },
  },
  {
    file: "project-api-auto-test-zh.png",
    spec: {
      badge: "chenxiaoyou.com/projects",
      category: "Case Study",
      title: "api_auto_test · 分层接口自动化回归框架",
      description: "基于 pytest 分层与数据驱动设计, 打通 Allure 报告与 Jenkins 门禁调度.",
      meta: "辰小右 · 项目案例",
    },
  },
  {
    file: "project-api-auto-test-en.png",
    spec: {
      badge: "chenxiaoyou.com/en/projects",
      category: "Case Study",
      title: "api_auto_test: Layered API regression framework",
      description: "Layered pytest suites with parameterized data, Jenkins pipelines, and Allure diagnostics.",
      meta: "Chen Xiaoyou · Case Study",
    },
  },
  {
    file: "project-mewhelp-zh.png",
    spec: {
      badge: "chenxiaoyou.com/projects",
      category: "Case Study",
      title: "mewhelp · 可观测 RAG 知识库助手",
      description: "覆盖文档切片, 混合检索召回与引用生成, 接入 Langfuse 追踪质量与延迟.",
      meta: "辰小右 · 项目案例",
    },
  },
  {
    file: "project-mewhelp-en.png",
    spec: {
      badge: "chenxiaoyou.com/en/projects",
      category: "Case Study",
      title: "mewhelp: Observable RAG assistant",
      description: "Heading-aware chunking, hybrid retrieval, grounded citations, and Langfuse tracing.",
      meta: "Chen Xiaoyou · Case Study",
    },
  },
  {
    file: "project-ai-eval-practice-zh.png",
    spec: {
      badge: "chenxiaoyou.com/projects",
      category: "Case Study",
      title: "AI 评测实践 · Agent 质量回归评测体系",
      description: "用测试开发方法建立黄金评测集, 量化指标体系与版本效果回归门禁.",
      meta: "辰小右 · 项目案例",
    },
  },
  {
    file: "project-ai-eval-practice-en.png",
    spec: {
      badge: "chenxiaoyou.com/en/projects",
      category: "Case Study",
      title: "AI Eval Practice: Agent quality regression suite",
      description: "Golden eval sets, calibrated LLM-as-judge scoring, and version regression gates.",
      meta: "Chen Xiaoyou · Case Study",
    },
  },
];

const selectedPosts = new Set(process.argv.slice(2));
if (!selectedPosts.size) {
  for (const card of staticCards) {
    await writeCard(card.file, card.spec);
  }

  await writeCoordinatesCard("coordinates-zh.jpg", {
    badge: "chenxiaoyou.com/coordinates",
    category: "Four Seasons",
    title: "人生的坐标",
    description: "四座城市, 四季光影. 手绘原画与交互式人生路线图.",
    route: "扬州 · 春 → 南京 · 秋 → 北京 · 冬 → 苏州 · 夏",
    meta: "辰小右 · www.chenxiaoyou.com",
  });

  await writeCoordinatesCard("coordinates-en.jpg", {
    badge: "chenxiaoyou.com/en/coordinates",
    category: "Four Seasons",
    title: "The Coordinates of Life",
    description: "Four cities across four seasons: painted landmarks on an interactive route map.",
    route: "Yangzhou → Nanjing → Beijing → Suzhou",
    meta: "Chen Xiaoyou · www.chenxiaoyou.com",
  });
}

const postFiles = readdirSync(blogDir)
  .filter((f) => /\.(md|mdx)$/i.test(f))
  .sort();

for (const file of postFiles) {
  const slug = parse(file).name;
  if (selectedPosts.size && !selectedPosts.has(slug)) continue;
  const fm = parseFrontmatter(readFileSync(join(blogDir, file), "utf8"));
  const dateStr = fm.pubDate ? fm.pubDate.slice(0, 10) : "";

  await writeCard(`blog-${slug}-zh.png`, {
    badge: "chenxiaoyou.com/blog",
    category: fm.category || "Article",
    title: fm.title || slug,
    description: fm.description || "",
    meta: `辰小右 · ${dateStr}`,
  });

  await writeCard(`blog-${slug}-en.png`, {
    badge: "chenxiaoyou.com/en/blog",
    category: fm.category || "Article",
    title: fm.titleEn || fm.title || slug,
    description: fm.descriptionEn || fm.description || "",
    meta: `Chen Xiaoyou · ${dateStr}`,
  });
}
