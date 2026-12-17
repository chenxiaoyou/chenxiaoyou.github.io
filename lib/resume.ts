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

export type BackgroundRow = {
  nameKey: TranslationKey;
  subKey: TranslationKey;
  valueKey: TranslationKey;
  logo: string;
  current?: boolean;
  duties?: readonly TranslationKey[];
  cityId?: CityCoordinate["id"];
  coordsShort?: string;
};

export type CityLandmark = {
  id: string;
  image: string;
  nameKey: TranslationKey;
  captionKey: TranslationKey;
  altKey: TranslationKey;
};

export type CityCoordinate = {
  id: "yangzhou" | "nanjing" | "beijing" | "suzhou";
  tabKey: TranslationKey;
  titleKey: TranslationKey;
  periodKey: TranslationKey;
  coordsLabel: string;
  inscriptionKey: TranslationKey;
  noteKey: TranslationKey;
  /** Exact Web Mercator coordinates on the 800x920 Eastern China map */
  mapX: number;
  mapY: number;
  pctX: number;
  pctY: number;
  labelAlign: "right" | "top-right" | "left" | "bottom-left";
  shortLabelZh: string;
  shortLabelEn: string;
  landmarks: readonly CityLandmark[];
};

export const CORE_TOOLS = ["Python", "pytest", "Jenkins", "Allure", "Langfuse"] as const;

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
    kind: "side",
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
  duties: ["pillarRegressionDesc", "pillarGateDesc", "pillarReliabilityDesc"],
  cityId: "beijing",
  coordsShort: "39.93°N",
};

export const EDUCATION: readonly BackgroundRow[] = [
  {
    nameKey: "expBuptName",
    subKey: "expBuptSub",
    valueKey: "expBuptValue",
    logo: "/assets/logo-bupt.png",
    cityId: "beijing",
    coordsShort: "39.96°N",
  },
  {
    nameKey: "expNjuptName",
    subKey: "expNjuptSub",
    valueKey: "expNjuptValue",
    logo: "/assets/logo-njupt.png",
    cityId: "nanjing",
    coordsShort: "32.05°N",
  },
];

export const COORDINATES: readonly CityCoordinate[] = [
  {
    id: "yangzhou",
    tabKey: "cityYzTab",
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
        image: "/assets/coordinates/yangzhou.jpg",
        nameKey: "lmYzWutingName",
        captionKey: "lmYzWutingCap",
        altKey: "cityYzAlt",
      },
      {
        id: "yz-wenchang",
        image: "/assets/coordinates/yz-wenchang.jpg",
        nameKey: "lmYzWenchangName",
        captionKey: "lmYzWenchangCap",
        altKey: "lmYzWenchangAlt",
      },
      {
        id: "yz-rapeseed",
        image: "/assets/coordinates/yz-rapeseed.jpg",
        nameKey: "lmYzRapeseedName",
        captionKey: "lmYzRapeseedCap",
        altKey: "lmYzRapeseedAlt",
      },
    ],
  },
  {
    id: "nanjing",
    tabKey: "cityNjTab",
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
        id: "nj-njupt",
        image: "/assets/coordinates/nanjing.jpg",
        nameKey: "lmNjNjuptName",
        captionKey: "lmNjNjuptCap",
        altKey: "cityNjAlt",
      },
      {
        id: "nj-wall",
        image: "/assets/coordinates/nj-maple.jpg",
        nameKey: "lmNjWallName",
        captionKey: "lmNjWallCap",
        altKey: "lmNjWallAlt",
      },
      {
        id: "nj-qinhuai",
        image: "/assets/coordinates/nj-qinhuai.jpg",
        nameKey: "lmNjQinhuaiName",
        captionKey: "lmNjQinhuaiCap",
        altKey: "lmNjQinhuaiAlt",
      },
    ],
  },
  {
    id: "beijing",
    tabKey: "cityBjTab",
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
        image: "/assets/coordinates/beijing.jpg",
        nameKey: "lmBjBuptName",
        captionKey: "lmBjBuptCap",
        altKey: "cityBjAlt",
      },
      {
        id: "bj-avic",
        image: "/assets/coordinates/bj-frost.jpg",
        nameKey: "lmBjAvicName",
        captionKey: "lmBjAvicCap",
        altKey: "lmBjAvicAlt",
      },
      {
        id: "bj-gugong",
        image: "/assets/coordinates/bj-gugong.jpg",
        nameKey: "lmBjGugongName",
        captionKey: "lmBjGugongCap",
        altKey: "lmBjGugongAlt",
      },
    ],
  },
  {
    id: "suzhou",
    tabKey: "citySzTab",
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
        image: "/assets/coordinates/suzhou.jpg",
        nameKey: "lmSzGardenName",
        captionKey: "lmSzGardenCap",
        altKey: "citySzAlt",
      },
      {
        id: "sz-pingjiang",
        image: "/assets/coordinates/sz-pingjiang.jpg",
        nameKey: "lmSzPingjiangName",
        captionKey: "lmSzPingjiangCap",
        altKey: "lmSzPingjiangAlt",
      },
      {
        id: "sz-jinjilake",
        image: "/assets/coordinates/sz-jinjilake.jpg",
        nameKey: "lmSzJinjiName",
        captionKey: "lmSzJinjiCap",
        altKey: "lmSzJinjiAlt",
      },
    ],
  },
];
