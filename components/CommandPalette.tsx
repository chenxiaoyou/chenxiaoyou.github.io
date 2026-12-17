"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useSite } from "@/lib/i18n";

type PaletteAction = {
  id: string;
  label: string;
  keywords: string;
  shortcut?: string;
  run: () => void;
};

const PYTEST_LINES = [
  "$ pytest resume_suite.py -v",
  "tests/regression.py::test_pipeline .............. PASSED [ 25%]",
  "tests/ci_gate.py::test_zero_escape .............. PASSED [ 50%]",
  "tests/ai_eval.py::test_llm_judge ................ PASSED [ 75%]",
  "tests/coordinates.py::test_four_cities .......... PASSED [100%]",
  "============= 4 passed in 0.12s · ready to ship =============",
];

export default function CommandPalette() {
  const { t, toggleLang } = useSite();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIdx, setActiveIdx] = useState(0);
  const [copied, setCopied] = useState(false);
  const [pytestLines, setPytestLines] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearPytestTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  const closePalette = useCallback(() => {
    clearPytestTimers();
    setOpen(false);
    setQuery("");
    setActiveIdx(0);
    setPytestLines([]);
  }, [clearPytestTimers]);

  const openPalette = useCallback(() => {
    setOpen(true);
    setQuery("");
    setActiveIdx(0);
    setPytestLines([]);
  }, []);

  const runPytest = useCallback(() => {
    clearPytestTimers();
    setPytestLines([PYTEST_LINES[0]]);
    PYTEST_LINES.slice(1).forEach((line, index) => {
      const id = window.setTimeout(() => {
        setPytestLines((prev) => [...prev, line]);
      }, (index + 1) * 160);
      timersRef.current.push(id);
    });
  }, [clearPytestTimers]);

  const toggleTheme = useCallback(() => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("site-theme", next);
    } catch {}
  }, []);

  const actions = useMemo<PaletteAction[]>(
    () => [
      {
        id: "pytest",
        label: t("cmdRunCheck"),
        keywords: "pytest test run resume-check whoami verify check 体检 测试",
        shortcut: "pytest",
        run: () => runPytest(),
      },
      {
        id: "fault",
        label: t("cmdInjectFault"),
        keywords: "fault inject ci gate simulate 故障 注入 演练",
        shortcut: "CI",
        run: () => {
          closePalette();
          window.dispatchEvent(new CustomEvent("resume:inject-fault"));
        },
      },
      {
        id: "coordinates",
        label: t("cmdGoCoordinates"),
        keywords: "coordinates map yangzhou nanjing beijing suzhou 人生坐标 地图",
        shortcut: "/coordinates",
        run: () => {
          closePalette();
          router.push("/coordinates/");
        },
      },
      {
        id: "resume",
        label: t("cmdDownloadResume"),
        keywords: "resume pdf download cv 简历 下载",
        shortcut: "PDF",
        run: () => {
          closePalette();
          const a = document.createElement("a");
          a.href = "/assets/resume.pdf";
          a.download = "resume.pdf";
          a.click();
        },
      },
      {
        id: "email",
        label: copied ? `${t("cmdCopyEmail")} · ${t("cmdCopied")}` : t("cmdCopyEmail"),
        keywords: "email mail copy contact chenxiaoyou19 邮箱 复制",
        shortcut: "copy",
        run: () => {
          navigator.clipboard?.writeText("chenxiaoyou19@gmail.com").catch(() => {});
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        },
      },
      {
        id: "github",
        label: t("cmdOpenGitHub"),
        keywords: "github repo code git 开源",
        shortcut: "↗",
        run: () => {
          closePalette();
          window.open("https://github.com/chenxiaoyou", "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "theme",
        label: t("cmdToggleTheme"),
        keywords: "theme dark light mode 主题 深浅",
        run: () => {
          toggleTheme();
          closePalette();
        },
      },
      {
        id: "lang",
        label: t("cmdToggleLang"),
        keywords: "language zh en chinese english 语言 中英文",
        run: () => {
          toggleLang();
          closePalette();
        },
      },
    ],
    [closePalette, copied, router, runPytest, t, toggleLang, toggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) || item.keywords.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((prev) => {
          if (prev) {
            clearPytestTimers();
            setPytestLines([]);
            return false;
          }
          setQuery("");
          setActiveIdx(0);
          return true;
        });
      }
    };
    const onOpenEvent = () => openPalette();
    window.addEventListener("keydown", onGlobalKey);
    window.addEventListener("resume:open-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onGlobalKey);
      window.removeEventListener("resume:open-palette", onOpenEvent);
      clearPytestTimers();
    };
  }, [clearPytestTimers, openPalette]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.setTimeout(() => inputRef.current?.focus(), 20);
    const onEsc = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closePalette();
      }
    };
    window.addEventListener("keydown", onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onEsc);
    };
  }, [closePalette, open]);

  if (!open) return null;

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      if (filtered.length > 0) setActiveIdx((idx) => (idx + 1) % filtered.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (filtered.length > 0) setActiveIdx((idx) => (idx - 1 + filtered.length) % filtered.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      filtered[activeIdx]?.run();
    }
  };

  return (
    <div
      className="cmd-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t("cmdOpenAria")}
      onClick={(event) => {
        if (event.target === event.currentTarget) closePalette();
      }}
    >
      <div className="cmd-dialog">
        <div className="cmd-dialog__head">
          <span className="cmd-dialog__prompt" aria-hidden="true">$</span>
          <input
            ref={inputRef}
            className="cmd-dialog__input"
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={t("cmdPlaceholder")}
            spellCheck={false}
            autoComplete="off"
          />
          <button
            type="button"
            className="cmd-dialog__esc"
            onClick={closePalette}
          >
            ESC
          </button>
        </div>

        <ul className="cmd-list" role="listbox">
          {filtered.length === 0 ? (
            <li className="cmd-list__empty">{t("cmdEmpty")}</li>
          ) : (
            filtered.map((item, index) => (
              <li key={item.id} role="option" aria-selected={index === activeIdx}>
                <button
                  type="button"
                  className={`cmd-item${index === activeIdx ? " is-active" : ""}`}
                  onMouseEnter={() => setActiveIdx(index)}
                  onClick={() => item.run()}
                >
                  <span className="cmd-item__label">{item.label}</span>
                  {item.shortcut ? (
                    <span className="cmd-item__tag">{item.shortcut}</span>
                  ) : null}
                </button>
              </li>
            ))
          )}
        </ul>

        {pytestLines.length > 0 ? (
          <pre className="cmd-terminal" aria-live="polite">
            {pytestLines.map((line, i) => (
              <span
                key={i}
                className={
                  i === 0
                    ? "cmd-terminal__cmd"
                    : i === PYTEST_LINES.length - 1
                      ? "cmd-terminal__summary"
                      : "cmd-terminal__pass"
                }
              >
                {line}
              </span>
            ))}
          </pre>
        ) : null}

        <div className="cmd-dialog__foot">
          <span>{t("cmdHint")}</span>
        </div>
      </div>
    </div>
  );
}
