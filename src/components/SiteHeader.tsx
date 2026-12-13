'use client';

import React from 'react';
import Link from 'next/link';
import {
  Activity,
  BookOpen,
  Compass,
  Download,
  ExternalLink,
  Flame,
  Gift,
  Globe,
  LayoutGrid,
  Moon,
  Send,
  Server,
  Sparkles,
  Sun,
  Trophy,
  Wind,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useApp } from './AppContext';
import { siteConfig } from '@/lib/data';

export type ActiveNavKey =
  | 'today'
  | 'vps'
  | 'airports'
  | 'clients'
  | 'guide'
  | 'benchmarks'
  | 'rankings'
  | 'rebates'
  | 'best'
  | 'providers';

export function SiteHeader({
  activeTab,
  onSelectTab,
}: {
  activeTab: ActiveNavKey;
  onSelectTab?: (tab: ActiveNavKey) => void;
}) {
  const { theme, toggleTheme, isEn, toggleLang, uiMode, toggleUiMode, setTgModalOpen } = useApp();
  const counts = siteConfig.navCounts;

  const navItems: Array<{
    key: ActiveNavKey;
    href: string;
    labelZh: string;
    labelEn: string;
    titleZh: string;
    count?: number;
    hot?: boolean;
    icon: React.ReactNode;
    isRoute?: boolean;
  }> = [
    {
      key: 'today',
      href: '/?tab=today',
      labelZh: '推荐',
      labelEn: 'Picks',
      titleZh: '今日推荐',
      count: counts.today,
      hot: true,
      icon: <Flame size={13.5} className="today-nav-flame" />,
    },
    {
      key: 'vps',
      href: '/?tab=vps',
      labelZh: 'VPS',
      labelEn: 'VPS',
      titleZh: 'VPS 套餐',
      count: counts.deals || 373,
      icon: <Server size={13.5} />,
    },
    {
      key: 'airports',
      href: '/?tab=airports',
      labelZh: '机场',
      labelEn: 'VPN',
      titleZh: '机场 / VPN',
      count: counts.airports,
      icon: <Wind size={13.5} />,
    },
    {
      key: 'clients',
      href: '/?tab=clients',
      labelZh: '客户端',
      labelEn: 'Apps',
      titleZh: '客户端',
      count: counts.clients,
      icon: <Download size={13.5} />,
    },
    {
      key: 'guide',
      href: '/?tab=guide',
      labelZh: '指南',
      labelEn: 'Guide',
      titleZh: '选机与测IP',
      icon: <BookOpen size={13.5} />,
    },
    {
      key: 'benchmarks',
      href: '/benchmarks/',
      labelZh: '实测',
      labelEn: 'Probes',
      titleZh: '热门套餐三网延迟与 ASN 实测榜',
      count: counts.benchmarks,
      icon: <Activity size={13.5} />,
      isRoute: true,
    },
    {
      key: 'rankings',
      href: '/rankings/',
      labelZh: '排行',
      labelEn: 'Rank',
      titleZh: '厂家与套餐实测排行榜',
      icon: <Trophy size={13.5} />,
      isRoute: true,
    },
    {
      key: 'rebates',
      href: '/?tab=rebates',
      labelZh: '返佣',
      labelEn: 'Rebates',
      titleZh: '返佣福利',
      count: counts.rebates,
      icon: <Gift size={13.5} />,
    },
  ];

  const isLite = uiMode === 'lite';

  return (
    <header className="site-header catalog-header">
      <div className="site-header-inner">
        <Link
          href="/"
          className="brand-link"
          aria-label={isEn ? 'Back to Home' : '返回首页'}
          onClick={(e) => {
            if (onSelectTab) {
              e.preventDefault();
              onSelectTab('vps');
            }
          }}
        >
          <BrandMark size={28} />
          <span className="brand-wordmark" style={{ fontSize: '16.5px' }}>
            <span>
              <b>X</b>Buding
            </span>
            <small>VPS</small>
          </span>
        </Link>

        <nav className="header-nav" aria-label={isEn ? 'Main Navigation' : '主导航'}>
          {navItems.map((item) => {
            const isActive = activeTab === item.key;
            const cls = `header-nav-item ${item.key === 'today' ? 'is-today-nav' : ''} ${isActive ? 'is-active' : ''}`;
            const inner = (
              <>
                {item.icon}
                {isEn ? item.labelEn : item.labelZh}
                {typeof item.count === 'number' && (
                  <span className={`header-nav-count ${item.hot ? 'is-hot' : ''}`}>{item.count}</span>
                )}
              </>
            );
            if (onSelectTab && !item.isRoute) {
              return (
                <a
                  key={item.key}
                  href={item.href}
                  className={cls}
                  title={item.titleZh}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectTab(item.key);
                  }}
                >
                  {inner}
                </a>
              );
            }
            return (
              <Link key={item.key} href={item.href} className={cls} title={item.titleZh}>
                {inner}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="header-tg-bot-pill"
            onClick={() => setTgModalOpen(true)}
            title={
              isEn
                ? 'Telegram real-time performance VPS deal & restock bot'
                : '电报机器人实时捕捉最新性能小鸡与热门补货，第一时间推送到群'
            }
          >
            <Send size={12.5} />
            <span className="hide-sm">{isEn ? 'TG Alerts' : '新鸡实时推送'}</span>
            <span className="show-sm-inline">{isEn ? 'TG' : '推送'}</span>
            <span className="header-tg-bot-dot" aria-hidden="true" />
          </button>

          <a
            href="https://xbuding.com"
            target="_blank"
            rel="noopener noreferrer"
            className="header-ai-topup-pill"
            title={
              isEn
                ? 'XBuding AI Subscription Top-up (ChatGPT / Claude / Cursor)'
                : '前往 XBuding 订阅商城：ChatGPT / Claude / Cursor 等 AI 会员正规代充'
            }
          >
            <Sparkles size={12.5} />
            <span className="hide-sm">{isEn ? 'AI Top-up' : 'AI 代充'}</span>
            <span className="show-sm-inline">{isEn ? 'AI' : 'AI代充'}</span>
            <ExternalLink size={11} />
          </a>

          <button
            type="button"
            className={`stayhere-pref-btn ui-mode-toggle-btn ${isLite ? 'is-lite-active' : ''}`}
            onClick={toggleUiMode}
            title={
              isLite
                ? isEn
                  ? 'Switch to Full Pro View'
                  : '切换回完整专业版（全屏 + 左侧多维筛选）'
                : isEn
                  ? 'Switch to Fresh Lite View'
                  : '切换为清新版（居中留白 · 简洁清透风格）'
            }
          >
            {isLite ? <LayoutGrid size={13} /> : <Compass size={13} />}
            <span>{isLite ? (isEn ? 'Pro' : '专业版') : isEn ? 'Lite' : '清新版'}</span>
          </button>

          <button
            type="button"
            className="stayhere-pref-btn lang-toggle-btn"
            style={{ height: 30, minHeight: 30, padding: '0 9px', fontSize: 12 }}
            onClick={toggleLang}
            title={isEn ? '切换为中文' : 'Switch to English'}
          >
            <Globe size={13} />
            <span className="tabular">{isEn ? '中' : 'EN'}</span>
          </button>

          <button
            type="button"
            className="stayhere-pref-btn theme-icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : '切换为深色模式'}
            title={theme === 'dark' ? (isEn ? 'Light Mode' : '切换到日间明亮') : isEn ? 'Dark Mode' : '切换到曜石深色'}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
      </div>
    </header>
  );
}
