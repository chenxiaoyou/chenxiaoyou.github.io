import type { TranslationKey } from "@/lib/i18n";

type StackItem =
  | { icon?: string; label: string; labelKey?: undefined }
  | { icon?: string; label?: undefined; labelKey: TranslationKey };

export type WorkEntry = {
  id: "api" | "eval" | "mewcode" | "mewhelp";
  kind: "work" | "side";
  tone: "active" | "planned" | "learning";
  titleKey: TranslationKey;
  statusKey: TranslationKey;
  lineKey: TranslationKey;
  bodyKey: TranslationKey;
  nodes: readonly [TranslationKey, TranslationKey, TranslationKey, TranslationKey];
  stack: readonly StackItem[];
  href: string | null;
};

type BackgroundRow = {
  nameKey: TranslationKey;
  subKey: TranslationKey;
  valueKey: TranslationKey;
  logo: string;
  current?: boolean;
};

export const WORKS: readonly WorkEntry[] = [
  {
    id: "api",
    kind: "work",
    tone: "active",
    titleKey: "workApiTitle",
    statusKey: "workApiStatus",
    lineKey: "workApiLine",
    bodyKey: "workApiBody",
    nodes: ["workApiNode1", "workApiNode2", "workApiNode3", "workApiNode4"],
    stack: [
      { icon: "python", label: "Pytest" },
      { icon: "jenkins", label: "Jenkins" },
      { label: "Allure" },
    ],
    href: "https://github.com/chenxiaoyou/api_auto_test",
  },
  {
    id: "eval",
    kind: "work",
    tone: "planned",
    titleKey: "workEvalTitle",
    statusKey: "workEvalStatus",
    lineKey: "workEvalLine",
    bodyKey: "workEvalBody",
    nodes: ["workEvalNode1", "workEvalNode2", "workEvalNode3", "workEvalNode4"],
    stack: [
      { labelKey: "chipEvalSet" },
      { labelKey: "chipMetrics" },
      { label: "LLM-as-judge" },
    ],
    href: null,
  },
  {
    id: "mewcode",
    kind: "side",
    tone: "learning",
    titleKey: "workMewcodeTitle",
    statusKey: "workMewcodeStatus",
    lineKey: "workMewcodeLine",
    bodyKey: "workMewcodeBody",
    nodes: ["workMewcodeNode1", "workMewcodeNode2", "workMewcodeNode3", "workMewcodeNode4"],
    stack: [
      { label: "Agent Loop" },
      { label: "Tools" },
      { label: "Memory" },
    ],
    href: null,
  },
  {
    id: "mewhelp",
    kind: "side",
    tone: "learning",
    titleKey: "workMewhelpTitle",
    statusKey: "workMewhelpStatus",
    lineKey: "workMewhelpLine",
    bodyKey: "workMewhelpBody",
    nodes: ["workMewhelpNode1", "workMewhelpNode2", "workMewhelpNode3", "workMewhelpNode4"],
    stack: [
      { icon: "langfuse", label: "Langfuse" },
      { label: "RAG" },
      { labelKey: "chipRetrieval" },
    ],
    href: null,
  },
];

export const EMPLOYMENT: BackgroundRow = {
  nameKey: "expBdName",
  subKey: "expBdSub",
  valueKey: "expBdValue",
  logo: "/assets/logo-bytedance.svg",
  current: true,
};

export const EDUCATION: readonly BackgroundRow[] = [
  {
    nameKey: "expBuptName",
    subKey: "expBuptSub",
    valueKey: "expBuptValue",
    logo: "/assets/logo-bupt.png",
  },
  {
    nameKey: "expNjuptName",
    subKey: "expNjuptSub",
    valueKey: "expNjuptValue",
    logo: "/assets/logo-njupt.png",
  },
];
