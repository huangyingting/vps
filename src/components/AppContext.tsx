'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Deal } from '@/lib/types';

export type ThemeMode = 'light' | 'dark';
export type LangMode = 'zh' | 'en';
export type UiMode = 'full' | 'lite';

interface AppContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  lang: LangMode;
  isEn: boolean;
  toggleLang: () => void;
  uiMode: UiMode;
  toggleUiMode: () => void;
  compareSlugs: string[];
  toggleCompare: (slug: string) => void;
  clearCompare: () => void;
  compareOpen: boolean;
  setCompareOpen: (open: boolean) => void;
  advisorOpen: boolean;
  setAdvisorOpen: (open: boolean) => void;
  advisorPresetPrompt: string;
  openAdvisorWithPrompt: (prompt: string) => void;
  feedbackOpen: boolean;
  setFeedbackOpen: (open: boolean) => void;
  tgModalOpen: boolean;
  setTgModalOpen: (open: boolean) => void;
  restockDeal: Deal | null;
  setRestockDeal: (deal: Deal | null) => void;
  toast: string | null;
  showToast: (msg: string) => void;
  copyText: (text: string, label?: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [lang, setLang] = useState<LangMode>('zh');
  const [uiMode, setUiMode] = useState<UiMode>('full');
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [advisorOpen, setAdvisorOpen] = useState(false);
  const [advisorPresetPrompt, setAdvisorPresetPrompt] = useState('');
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [tgModalOpen, setTgModalOpen] = useState(false);
  const [restockDeal, setRestockDeal] = useState<Deal | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem('xb_theme') as ThemeMode | null;
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setTheme(savedTheme);
        document.documentElement.setAttribute('data-theme', savedTheme);
      }
      const savedLang = localStorage.getItem('xb_lang') as LangMode | null;
      if (savedLang === 'zh' || savedLang === 'en') {
        setLang(savedLang);
      }
      const savedUi = localStorage.getItem('xb_ui_mode') as UiMode | null;
      if (savedUi === 'full' || savedUi === 'lite') {
        setUiMode(savedUi);
        document.documentElement.setAttribute('data-ui-mode', savedUi);
      }
      const savedCompare = localStorage.getItem('xb_compare');
      if (savedCompare) {
        const parsed = JSON.parse(savedCompare);
        if (Array.isArray(parsed)) setCompareSlugs(parsed.slice(0, 4));
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(t);
  }, [toast]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: ThemeMode = prev === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      try {
        localStorage.setItem('xb_theme', next);
      } catch {}
      return next;
    });
  }, []);

  const toggleLang = useCallback(() => {
    setLang((prev) => {
      const next: LangMode = prev === 'zh' ? 'en' : 'zh';
      try {
        localStorage.setItem('xb_lang', next);
      } catch {}
      return next;
    });
  }, []);

  const toggleUiMode = useCallback(() => {
    setUiMode((prev) => {
      const next: UiMode = prev === 'full' ? 'lite' : 'full';
      document.documentElement.setAttribute('data-ui-mode', next);
      try {
        localStorage.setItem('xb_ui_mode', next);
      } catch {}
      return next;
    });
  }, []);

  const toggleCompare = useCallback(
    (slug: string) => {
      setCompareSlugs((prev) => {
        let next: string[];
        if (prev.includes(slug)) {
          next = prev.filter((s) => s !== slug);
        } else if (prev.length >= 4) {
          showToast(lang === 'en' ? 'Compare up to 4 plans at once' : '最多同时对比 4 款套餐，请先移除一个');
          return prev;
        } else {
          next = [...prev, slug];
        }
        try {
          localStorage.setItem('xb_compare', JSON.stringify(next));
        } catch {}
        return next;
      });
    },
    [lang, showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareSlugs([]);
    setCompareOpen(false);
    try {
      localStorage.removeItem('xb_compare');
    } catch {}
  }, []);

  const openAdvisorWithPrompt = useCallback((prompt: string) => {
    setAdvisorPresetPrompt(prompt);
    setAdvisorOpen(true);
  }, []);

  const copyText = useCallback(
    (text: string, label?: string) => {
      if (typeof navigator !== 'undefined' && navigator.clipboard) {
        navigator.clipboard.writeText(text).catch(() => {});
      }
      showToast(
        label
          ? lang === 'en'
            ? `Copied ${label}: ${text}`
            : `已复制${label}：${text}`
          : lang === 'en'
            ? `Copied: ${text}`
            : `已复制：${text}`
      );
    },
    [lang, showToast]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      lang,
      isEn: lang === 'en',
      toggleLang,
      uiMode,
      toggleUiMode,
      compareSlugs,
      toggleCompare,
      clearCompare,
      compareOpen,
      setCompareOpen,
      advisorOpen,
      setAdvisorOpen,
      advisorPresetPrompt,
      openAdvisorWithPrompt,
      feedbackOpen,
      setFeedbackOpen,
      tgModalOpen,
      setTgModalOpen,
      restockDeal,
      setRestockDeal,
      toast,
      showToast,
      copyText,
    }),
    [
      theme,
      toggleTheme,
      lang,
      toggleLang,
      uiMode,
      toggleUiMode,
      compareSlugs,
      toggleCompare,
      clearCompare,
      compareOpen,
      advisorOpen,
      advisorPresetPrompt,
      openAdvisorWithPrompt,
      feedbackOpen,
      tgModalOpen,
      restockDeal,
      toast,
      showToast,
      copyText,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
