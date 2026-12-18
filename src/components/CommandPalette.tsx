import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SITE_META } from "@/lib/site-data";
import { useSite } from "@/lib/useSite";

export type CmdPost = {
  slug: string;
  titleZh: string;
  titleEn: string;
  category: string;
};

type CommandEntry = {
  id: string;
  group: "nav" | "actions" | "blog";
  label: string;
  keywords: string;
  shortcut?: string;
  run: () => void;
};

export default function CommandPalette({ posts = [] }: { posts?: CmdPost[] }) {
  const { lang, t, toggleLang, toggleTheme } = useSite();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    setQuery("");
    setSelectedIndex(0);
    const opener = openerRef.current;
    openerRef.current = null;
    if (opener && opener.isConnected) {
      window.setTimeout(() => opener.focus(), 0);
    }
  }, []);

  const openPalette = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      openerRef.current = document.activeElement;
    }
    setOpen(true);
    setQuery("");
    setSelectedIndex(0);
  }, []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(SITE_META.email);
    } catch {}
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }, []);

  const commands = useMemo<CommandEntry[]>(() => {
    const go = (url: string) => {
      close();
      window.location.href = url;
    };

    const navEntries: CommandEntry[] = [
      { id: "home", group: "nav", label: t("cmdGoHome"), keywords: "home index 首页", shortcut: "H", run: () => go("/") },
      { id: "projects", group: "nav", label: t("cmdGoProjects"), keywords: "projects work mewcode pytest 项目 开源", shortcut: "P", run: () => go("/#projects") },
      { id: "stack", group: "nav", label: t("cmdGoStack"), keywords: "stack tech typescript python astro 技术栈", shortcut: "S", run: () => go("/#stack") },
      { id: "experience", group: "nav", label: t("cmdGoExperience"), keywords: "experience career bytedance bupt 经历", shortcut: "E", run: () => go("/#experience") },
      { id: "blog", group: "nav", label: t("cmdGoBlog"), keywords: "blog writing mdx articles 博客 文章", shortcut: "B", run: () => go("/blog/") },
      { id: "coordinates", group: "nav", label: t("cmdGoCoordinates"), keywords: "coordinates cities map yangzhou nanjing beijing suzhou 人生坐标", shortcut: "C", run: () => go("/coordinates/") },
    ];

    const actionEntries: CommandEntry[] = [
      {
        id: "theme",
        group: "actions",
        label: t("cmdToggleTheme"),
        keywords: "theme dark light mode 主题 深色 浅色",
        shortcut: "T",
        run: () => {
          toggleTheme();
          close();
        },
      },
      {
        id: "lang",
        group: "actions",
        label: t("cmdToggleLang"),
        keywords: "language zh en english chinese 语言 中英文",
        shortcut: "L",
        run: () => {
          toggleLang();
          close();
        },
      },
      {
        id: "email",
        group: "actions",
        label: copied ? `${t("cmdCopyEmail")} · ${t("cmdCopiedFeedback")} ✓` : t("cmdCopyEmail"),
        keywords: "email mail contact copy 邮箱 联系",
        run: () => {
          void copyEmail();
        },
      },
      {
        id: "resume",
        group: "actions",
        label: t("cmdDownloadResume"),
        keywords: "resume pdf cv 简历",
        run: () => {
          close();
          window.open(SITE_META.resumePdf, "_blank", "noopener,noreferrer");
        },
      },
      {
        id: "github",
        group: "actions",
        label: t("cmdOpenGitHub"),
        keywords: "github git code repo 开源",
        run: () => {
          close();
          window.open(SITE_META.githubUrl, "_blank", "noopener,noreferrer");
        },
      },
    ];

    const blogEntries: CommandEntry[] = posts.map((post) => ({
      id: `post-${post.slug}`,
      group: "blog",
      label: lang === "zh" ? post.titleZh : post.titleEn,
      keywords: `${post.titleZh} ${post.titleEn} ${post.category} blog post 文章`,
      shortcut: post.category,
      run: () => go(`/blog/${post.slug}/`),
    }));

    return [...navEntries, ...actionEntries, ...blogEntries];
  }, [close, copied, copyEmail, lang, posts, t, toggleLang, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return commands;
    return commands.filter(
      (cmd) =>
        cmd.label.toLowerCase().includes(q) ||
        cmd.keywords.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    const onGlobalKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (open) close();
        else openPalette();
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        close();
      }
    };

    const onOpenEvent = () => openPalette();
    window.addEventListener("keydown", onGlobalKey);
    window.addEventListener("open-command-palette", onOpenEvent);
    return () => {
      window.removeEventListener("keydown", onGlobalKey);
      window.removeEventListener("open-command-palette", onOpenEvent);
    };
  }, [close, open, openPalette]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = window.setTimeout(() => inputRef.current?.focus(), 10);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.clearTimeout(id);
    };
  }, [open]);

  if (!open) return null;

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSelectedIndex((idx) => (filtered.length ? (idx + 1) % filtered.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSelectedIndex((idx) =>
        filtered.length ? (idx - 1 + filtered.length) % filtered.length : 0
      );
    } else if (event.key === "Enter" && filtered[selectedIndex]) {
      event.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  const groups: { key: CommandEntry["group"]; label: string }[] = [
    { key: "nav", label: t("cmdGroupNav") },
    { key: "actions", label: t("cmdGroupActions") },
    { key: "blog", label: t("cmdGroupBlog") },
  ];

  return (
    <div
      className="fixed inset-0 flex items-start justify-center pt-[12vh] px-4"
      style={{
        zIndex: "var(--z-modal)",
        backgroundColor: "rgba(4, 6, 9, 0.62)",
        backdropFilter: "blur(6px)",
      }}
      role="dialog"
      aria-modal="true"
      aria-label={t("cmdOpenAria")}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div
        className="w-full max-w-lg rounded-[14px] border overflow-hidden shadow-2xl"
        style={{
          backgroundColor: "var(--surface)",
          borderColor: "var(--border-strong)",
          color: "var(--ink)",
        }}
      >
        {/* Search Input Bar */}
        <div
          className="flex items-center gap-3 px-4 py-3.5 border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <span className="font-mono-code text-meta" style={{ color: "var(--accent)" }} aria-hidden="true">
            &gt;
          </span>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder={t("cmdPlaceholder")}
            aria-label={t("cmdPlaceholder")}
            className="w-full bg-transparent border-0 outline-none text-body"
            style={{ color: "var(--ink)" }}
          />
          <button
            type="button"
            onClick={close}
            className="px-2 py-0.5 rounded-[5px] border font-mono-code text-meta cursor-pointer"
            style={{ borderColor: "var(--border)", color: "var(--ink-subtle)" }}
          >
            Esc
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[55vh] overflow-y-auto p-2 space-y-2">
          {filtered.length === 0 ? (
            <div className="py-8 text-center text-meta" style={{ color: "var(--ink-muted)" }}>
              {t("cmdEmpty")}
            </div>
          ) : (
            groups.map((grp) => {
              const items = filtered.filter((item) => item.group === grp.key);
              if (items.length === 0) return null;
              return (
                <div key={grp.key} className="space-y-0.5">
                  <div
                    className="px-3 py-1 text-meta font-medium"
                    style={{ color: "var(--ink-subtle)" }}
                  >
                    {grp.label}
                  </div>
                  {items.map((item) => {
                    const globalIdx = filtered.indexOf(item);
                    const isSelected = globalIdx === selectedIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onMouseEnter={() => setSelectedIndex(globalIdx)}
                        onClick={() => item.run()}
                        className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-[8px] text-left cursor-pointer transition-colors duration-100"
                        style={{
                          backgroundColor: isSelected ? "var(--surface-hover)" : "transparent",
                          color: isSelected ? "var(--ink)" : "var(--ink-muted)",
                        }}
                      >
                        <span className="text-meta font-medium truncate">{item.label}</span>
                        {item.shortcut ? (
                          <kbd
                            className="font-mono-code text-meta px-1.5 py-0.5 rounded-[4px] border shrink-0"
                            style={{
                              borderColor: "var(--border)",
                              backgroundColor: "var(--bg)",
                              color: "var(--ink-subtle)",
                            }}
                          >
                            {item.shortcut}
                          </kbd>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Hints */}
        <div
          className="px-4 py-2.5 border-t flex items-center justify-between text-meta font-mono-code"
          style={{
            borderColor: "var(--border)",
            backgroundColor: "var(--bg)",
            color: "var(--ink-subtle)",
          }}
        >
          <span>{t("cmdHint")}</span>
        </div>
      </div>
    </div>
  );
}
