'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpDown,
  Building2,
  ChevronDown,
  ChevronUp,
  Coins,
  Filter,
  Flame,
  Globe,
  LayoutGrid,
  List,
  MessageSquarePlus,
  Route,
  Search,
  SlidersHorizontal,
  Snowflake,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  deals,
  getAnnualUsd,
  getDealHaystack,
  matchesRouteFilter,
  matchesUseCase,
  providerProfiles,
  providers,
  REGION_LABELS,
  RISK_BADGE_LABELS,
  VENDOR_TYPE_LABELS,
} from '@/lib/data';
import type { Deal } from '@/lib/types';
import { SiteHeader, type ActiveNavKey } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { DealBentoCard, DealCompactRow, DealQuickViewModal } from './DealCard';
import { ProviderLogo } from './BrandMark';
import { AirportsTab } from './AirportsTab';
import { ClientsTab } from './ClientsTab';
import { GuideTab } from './GuideTab';
import { RebatesTab } from './RebatesTab';
import { BenchmarksClient } from './BenchmarksClient';
import { RankingsClient } from './RankingsClient';
import { useApp } from './AppContext';

const REGION_BUTTONS = [
  { id: 'us_west', zh: '美西', en: 'US West', title: '美西 · 洛杉矶/硅谷' },
  { id: 'hk', zh: '香港', en: 'HK', title: '中国香港' },
  { id: 'jp', zh: '日本', en: 'Japan', title: '日本 · 东京/大阪' },
  { id: 'sg', zh: '新加坡', en: 'SG', title: '新加坡' },
  { id: 'tw', zh: '台湾', en: 'TW', title: '中国台湾' },
  { id: 'kr', zh: '韩国', en: 'KR', title: '韩国首尔' },
  { id: 'us_east', zh: '美东/中部', en: 'US East', title: '美东/中部 · 纽约/达拉斯' },
  { id: 'de', zh: '德国', en: 'Germany', title: '德国 · 法兰克福/纽伦堡' },
  { id: 'nl', zh: '荷兰', en: 'NL', title: '荷兰阿姆斯特丹' },
  { id: 'uk', zh: '英国', en: 'UK', title: '英国伦敦' },
  { id: 'md', zh: '欧洲离岸', en: 'Offshore', title: '卢森堡/东欧离岸' },
  { id: 'ca', zh: '加拿大', en: 'Canada', title: '加拿大' },
];

const USE_CASES = [
  { id: 'all', zh: '全部用途', en: 'All Uses', title: '不限用途' },
  { id: 'front', zh: '链式前置', en: 'Relay Front', title: '三网回国优化 + 大端口低丢包，专门用来拉海外纯净落地机' },
  { id: 'direct', zh: '三网直连', en: 'CN Direct', title: 'CN2 GIA / 9929 / CMIN2 / 亚太优化，一台机搞定晚高峰直连' },
  { id: 'ai_tk', zh: 'AI·TK落地', en: 'AI / TikTok', title: '双 ISP / 真家宽 / 原生低风控 IP，解锁 ChatGPT、Claude、TikTok' },
  { id: 'website', zh: '免备案建站', en: 'Web Hosting', title: '老牌稳健不折腾、内存硬盘均衡，适合博客、外贸独立站与生产 API' },
  { id: 'budget', zh: '百元年付', en: 'Budget Yr', title: '年付 ¥180 以内高性价比小鸡，适合轻量脚本、学习测试与备用机' },
  { id: 'storage', zh: '大盘存储', en: 'Storage', title: '200GB ~ 10TB 大容量硬盘，适合网盘、异地备份与媒体库' },
];

const ROUTE_CHIPS = [
  { id: 'all', zh: '全部线路', en: 'All Routes' },
  { id: 'cn2_gia', zh: 'CN2 GIA 精品', en: 'CN2 GIA' },
  { id: 'as9929', zh: 'AS9929 / 4837', en: 'AS9929 / 4837' },
  { id: 'cmi', zh: '移动 CMI / CMIN2', en: 'CMI / CMIN2' },
  { id: 'jp_opt', zh: '日本软银 / IIJ', en: 'SoftBank / IIJ' },
  { id: 'isp', zh: '双ISP / 真家宽', en: 'Dual-ISP / Resi' },
  { id: 'bgp', zh: '国际 BGP 性价比', en: 'Global BGP' },
  { id: 'dmca', zh: '无视DMCA 抗投诉', en: 'DMCA-Ignored' },
];

const PRICE_BUCKETS = [
  { id: 'all', zh: '全部价位', subZh: '不限预算', en: 'All Budgets', subEn: 'Any' },
  { id: 'u15', zh: '≤ $15 / 年', subZh: '≈¥108 内', en: '≤ $15 / yr', subEn: '~¥108' },
  { id: '15_30', zh: '$15 – $30 / 年', subZh: '≈¥108–218', en: '$15 – $30 / yr', subEn: '~¥108–218' },
  { id: '30_60', zh: '$30 – $60 / 年', subZh: '≈¥218–435', en: '$30 – $60 / yr', subEn: '~¥218–435' },
  { id: 'o60', zh: '$60+ / 年', subZh: '高端专线', en: '$60+ / yr', subEn: 'Premium' },
];

export function CatalogApp() {
  const { isEn, setFeedbackOpen } = useApp();

  const [activeTab, setActiveTab] = useState<ActiveNavKey>('vps');
  const [section, setSection] = useState<'all' | 'black_friday' | 'xmas_1212' | 'evergreen' | 'providers'>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'in_stock' | 'out_of_stock'>('all');
  const [cycleFilter, setCycleFilter] = useState<'all' | 'yearly' | 'monthly'>('all');
  const [priceBucket, setPriceBucket] = useState('all');
  const [macroRegion, setMacroRegion] = useState<'all' | 'us' | 'apac' | 'eu'>('all');
  const [regionFilter, setRegionFilter] = useState('all');
  const [useCase, setUseCase] = useState('all');
  const [routeFilter, setRouteFilter] = useState('all');
  const [providerFilter, setProviderFilter] = useState('');
  const [providerSearch, setProviderSearch] = useState('');
  const [showAllProviders, setShowAllProviders] = useState(false);
  const [search, setSearch] = useState('');
  const [onlyInStock, setOnlyInStock] = useState(false);
  const [onlyRecurring, setOnlyRecurring] = useState(false);
  const [onlyLimited, setOnlyLimited] = useState(false);
  const [onlyBigDisk, setOnlyBigDisk] = useState(false);
  const [sortBy, setSortBy] = useState<'latest' | 'score' | 'price_asc' | 'price_desc'>('latest');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(48);
  const [quickViewDeal, setQuickViewDeal] = useState<Deal | null>(null);

  // Sync URL query parameters on mount / popstate (avoiding useSearchParams CSR bailout)
  useEffect(() => {
    const syncFromUrl = () => {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const tab = params.get('tab') as ActiveNavKey | null;
      if (tab && ['today', 'vps', 'airports', 'clients', 'guide', 'benchmarks', 'rankings', 'rebates', 'providers'].includes(tab)) {
        if (tab === 'providers') {
          setActiveTab('vps');
          setSection('providers');
        } else {
          setActiveTab(tab);
        }
      } else {
        setActiveTab('vps');
      }
      const prov = params.get('provider');
      if (prov) {
        setActiveTab('vps');
        setSection('all');
        setProviderFilter(prov);
      }
      const sec = params.get('section');
      if (sec === 'black_friday' || sec === 'xmas_1212' || sec === 'evergreen') {
        setActiveTab('vps');
        setSection(sec);
      }
    };
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const handleSelectTab = (tab: ActiveNavKey) => {
    setActiveTab(tab);
    if (tab === 'vps' && section === 'providers') setSection('all');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (tab === 'vps') {
        url.searchParams.delete('tab');
      } else {
        url.searchParams.set('tab', tab);
      }
      url.searchParams.delete('provider');
      window.history.pushState({}, '', url.toString());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Precomputed counts for sidebar
  const stats = useMemo(() => {
    const counts = {
      total: deals.length,
      yearly: 0,
      monthly: 0,
      bf: 0,
      xmas: 0,
      evergreen: 0,
      inStock: 0,
      oos: 0,
      price: { all: deals.length, u15: 0, '15_30': 0, '30_60': 0, o60: 0 } as Record<string, number>,
      macro: { all: deals.length, us: 0, apac: 0, eu: 0 } as Record<string, number>,
      region: {} as Record<string, number>,
      provider: {} as Record<string, number>,
    };
    for (const d of deals) {
      if (d.billingCycle === 'yearly' || d.billingCycle === 'biennially' || d.billingCycle === 'triennially') counts.yearly++;
      else counts.monthly++;
      if (d.section === 'black_friday') counts.bf++;
      else if (d.section === 'xmas_1212') counts.xmas++;
      else counts.evergreen++;
      if (d.stockStatus === 'out_of_stock') counts.oos++;
      else counts.inStock++;

      const ann = getAnnualUsd(d);
      if (ann <= 15) counts.price.u15++;
      else if (ann <= 30) counts.price['15_30']++;
      else if (ann <= 60) counts.price['30_60']++;
      else counts.price.o60++;

      const regMeta = REGION_LABELS[d.regionGroup];
      if (regMeta && counts.macro[regMeta.macro] !== undefined) counts.macro[regMeta.macro]++;
      counts.region[d.regionGroup] = (counts.region[d.regionGroup] || 0) + 1;
      counts.provider[d.providerSlug] = (counts.provider[d.providerSlug] || 0) + 1;
    }
    return counts;
  }, []);

  // Providers with at least 1 deal, sorted by deal count
  const activeProviders = useMemo(() => {
    const q = providerSearch.trim().toLowerCase();
    return providers
      .filter((p) => (stats.provider[p.slug] || 0) > 0)
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q))
      .sort((a, b) => (stats.provider[b.slug] || 0) - (stats.provider[a.slug] || 0));
  }, [providerSearch, stats.provider]);

  // Filtered VPS deals
  const filteredDeals = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deals
      .filter((d) => {
        if (section === 'black_friday' && d.section !== 'black_friday') return false;
        if (section === 'xmas_1212' && d.section !== 'xmas_1212') return false;
        if (section === 'evergreen' && d.section !== 'evergreen') return false;

        if (stockFilter === 'in_stock' && d.stockStatus === 'out_of_stock') return false;
        if (stockFilter === 'out_of_stock' && d.stockStatus !== 'out_of_stock') return false;
        if (onlyInStock && d.stockStatus === 'out_of_stock') return false;

        if (cycleFilter === 'yearly' && !['yearly', 'biennially', 'triennially'].includes(d.billingCycle)) return false;
        if (cycleFilter === 'monthly' && !['monthly', 'quarterly', 'semiannually'].includes(d.billingCycle)) return false;

        if (onlyRecurring && !d.isRecurringPrice) return false;
        if (onlyLimited && d.stockStatus !== 'limited') return false;
        if (onlyBigDisk && !matchesUseCase(d, 'storage') && !/(\d+\s*tb|不限流量)/i.test(d.traffic || '')) return false;

        if (priceBucket !== 'all') {
          const ann = getAnnualUsd(d);
          if (priceBucket === 'u15' && ann > 15) return false;
          if (priceBucket === '15_30' && (ann <= 15 || ann > 30)) return false;
          if (priceBucket === '30_60' && (ann <= 30 || ann > 60)) return false;
          if (priceBucket === 'o60' && ann <= 60) return false;
        }

        if (macroRegion !== 'all') {
          const regMeta = REGION_LABELS[d.regionGroup];
          if (!regMeta || regMeta.macro !== macroRegion) return false;
        }
        if (regionFilter !== 'all' && d.regionGroup !== regionFilter) return false;
        if (!matchesUseCase(d, useCase)) return false;
        if (!matchesRouteFilter(d, routeFilter)) return false;
        if (providerFilter && d.providerSlug !== providerFilter) return false;

        if (q && !getDealHaystack(d).includes(q)) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'score') return (b.recommendScore || 0) - (a.recommendScore || 0);
        if (sortBy === 'price_asc') return getAnnualUsd(a) - getAnnualUsd(b);
        if (sortBy === 'price_desc') return getAnnualUsd(b) - getAnnualUsd(a);
        if (Boolean(a.isPinned) !== Boolean(b.isPinned)) return a.isPinned ? -1 : 1;
        return (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999);
      });
  }, [
    section,
    stockFilter,
    onlyInStock,
    cycleFilter,
    onlyRecurring,
    onlyLimited,
    onlyBigDisk,
    priceBucket,
    macroRegion,
    regionFilter,
    useCase,
    routeFilter,
    providerFilter,
    search,
    sortBy,
  ]);

  const todayPicks = useMemo(() => {
    return deals
      .filter((d) => d.isTodayPick)
      .sort((a, b) => (a.todayPickOrder ?? 999) - (b.todayPickOrder ?? 999));
  }, []);

  const xmasDeals = useMemo(() => deals.filter((d) => d.section === 'xmas_1212'), []);

  const hasActiveFilters =
    Boolean(search) ||
    Boolean(providerFilter) ||
    cycleFilter !== 'all' ||
    priceBucket !== 'all' ||
    macroRegion !== 'all' ||
    regionFilter !== 'all' ||
    useCase !== 'all' ||
    routeFilter !== 'all' ||
    onlyInStock ||
    onlyRecurring ||
    onlyLimited ||
    onlyBigDisk;

  const resetAllFilters = () => {
    setSearch('');
    setProviderFilter('');
    setCycleFilter('all');
    setPriceBucket('all');
    setMacroRegion('all');
    setRegionFilter('all');
    setUseCase('all');
    setRouteFilter('all');
    setOnlyInStock(false);
    setOnlyRecurring(false);
    setOnlyLimited(false);
    setOnlyBigDisk(false);
    setStockFilter('all');
  };

  const displayedProviders = showAllProviders ? activeProviders : activeProviders.slice(0, 12);

  return (
    <div className="app-shell fullscreen-shell">
      <a href="#main" className="skip-link">
        {isEn ? 'Skip to main content' : '跳到主要内容'}
      </a>

      <SiteHeader activeTab={activeTab} onSelectTab={handleSelectTab} />

      <main id="main" className="app-main" tabIndex={-1}>
        <h1 className="sr-only">
          全球高性价比海外 VPS 精选与黑五特惠聚合 ({deals.length}款)
        </h1>

        {activeTab === 'today' && (
          <div style={{ maxWidth: 1360, margin: '0 auto', padding: '18px 20px 56px' }}>
            {/* Xmas / 12.12 Showcase Banner */}
            <section
              className="vps-list-panel"
              style={{
                padding: '20px 22px',
                marginBottom: 18,
                background:
                  'linear-gradient(135deg, rgba(28, 102, 80, 0.1) 0%, rgba(217, 119, 6, 0.08) 55%, rgba(220, 38, 38, 0.08) 100%)',
                borderColor: 'var(--positive-border)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
                <div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                    <span className="route-badge sm tone-rose">
                      <Snowflake size={11} /> 圣诞节 &amp; 双十二年终特惠狂欢会场
                    </span>
                    <span className="route-badge sm tone-pine">{xmasDeals.length} 款精选</span>
                  </div>
                  <h2 style={{ fontSize: 20, fontWeight: 850, margin: '4px 0' }}>
                    {isEn ? "Today's Curated High-Value VPS Picks" : `今日编辑精选 · 严选 ${todayPicks.length} 款闭眼入高性价比小鸡`}
                  </h2>
                  <p style={{ fontSize: 13, color: 'var(--ink-2)', margin: 0 }}>
                    {isEn
                      ? 'Hand-picked Christmas / Double-12 flash offers, CN2 GIA / 9929 / CMIN2 routes, and verified residential IP deals.'
                      : '严选双十二限时直降、双旦循环折上折、冬日三网精品优化与年终流量翻倍预售款，拒绝虚标灵车。'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="app-btn"
                    onClick={() => {
                      setActiveTab('vps');
                      setSection('xmas_1212');
                    }}
                  >
                    <Snowflake size={14} />
                    <span>{isEn ? `View ${xmasDeals.length} Holiday Deals` : `直达圣诞/双12专场 (${xmasDeals.length})`}</span>
                  </button>
                  <button
                    type="button"
                    className="stayhere-pref-btn"
                    style={{ height: 36 }}
                    onClick={() => {
                      setActiveTab('vps');
                      setSection('all');
                    }}
                  >
                    <span>{isEn ? `Browse All ${deals.length} VPS` : `浏览全部 ${deals.length} 款`}</span>
                  </button>
                </div>
              </div>
            </section>

            <section className="vps-bento-grid" aria-label="今日精选套餐">
              {todayPicks.map((deal) => (
                <DealBentoCard key={deal.id} deal={deal} onQuickView={setQuickViewDeal} />
              ))}
            </section>
          </div>
        )}

        {activeTab === 'vps' && (
          <div className="catalog-split-layout">
            {/* Left Multi-Facet Filter Sidebar */}
            <aside
              className={`catalog-sidebar ${mobileSidebarOpen ? 'is-mobile-open' : ''}`}
              aria-label={isEn ? 'Filter Sidebar' : '左侧筛选面板'}
            >
              <div className="sidebar-sticky-head">
                <div className="sidebar-head-left">
                  <SlidersHorizontal size={14} />
                  <strong>{isEn ? 'Filters' : '筛选面板'}</strong>
                  <span className="sidebar-match-pill tabular">
                    {filteredDeals.length} {isEn ? 'plans' : '款'}
                  </span>
                </div>
                <div className="sidebar-head-right">
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="sidebar-feedback-btn"
                      onClick={resetAllFilters}
                      title="重置筛选"
                    >
                      <span>{isEn ? 'Reset' : '重置'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="sidebar-feedback-btn"
                    onClick={() => setFeedbackOpen(true)}
                    title="推荐好价 / 信息反馈"
                  >
                    <MessageSquarePlus size={12.5} />
                    <span>{isEn ? 'Feedback' : '推荐/反馈'}</span>
                  </button>
                  <button
                    type="button"
                    className="sidebar-close-mobile"
                    aria-label="关闭筛选侧栏"
                    onClick={() => setMobileSidebarOpen(false)}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              <div className="sidebar-scroll-body">
                {/* Top pinned search & quick toggles */}
                <div className="sidebar-block sidebar-top-pinned">
                  <div className="sidebar-search-box">
                    <Search size={14} />
                    <input
                      type="search"
                      className="bare-input"
                      placeholder={isEn ? 'Provider / specs / DC / code...' : '搜商家 / 规格 / 机房 / 优惠码…'}
                      aria-label="搜索套餐"
                      value={search}
                      onChange={(e) => {
                        setSearch(e.target.value);
                        setVisibleCount(48);
                      }}
                    />
                  </div>

                  <div className="sidebar-cycle-seg" role="group" aria-label="付款周期">
                    <button
                      type="button"
                      className={cycleFilter === 'all' ? 'active' : ''}
                      onClick={() => setCycleFilter('all')}
                    >
                      {isEn ? 'All' : '全部'}
                      <span className="tabular">{stats.total}</span>
                    </button>
                    <button
                      type="button"
                      className={cycleFilter === 'yearly' ? 'active' : ''}
                      onClick={() => setCycleFilter('yearly')}
                    >
                      {isEn ? 'Yearly' : '年付'}
                      <span className="tabular">{stats.yearly}</span>
                    </button>
                    <button
                      type="button"
                      className={cycleFilter === 'monthly' ? 'active' : ''}
                      onClick={() => setCycleFilter('monthly')}
                    >
                      {isEn ? 'Monthly' : '月付'}
                      <span className="tabular">{stats.monthly}</span>
                    </button>
                  </div>

                  <div className="sidebar-quick-toggles">
                    <button
                      type="button"
                      className={`side-toggle-chip ${onlyInStock ? 'is-active' : ''}`}
                      aria-pressed={onlyInStock}
                      onClick={() => setOnlyInStock((v) => !v)}
                    >
                      <span>{isEn ? 'In Stock' : '仅看有货'}</span>
                    </button>
                    <button
                      type="button"
                      className={`side-toggle-chip ${onlyRecurring ? 'is-active' : ''}`}
                      aria-pressed={onlyRecurring}
                      onClick={() => setOnlyRecurring((v) => !v)}
                    >
                      <span>{isEn ? 'Recurring' : '续费同价'}</span>
                    </button>
                    <button
                      type="button"
                      className={`side-toggle-chip ${onlyLimited ? 'is-active' : ''}`}
                      aria-pressed={onlyLimited}
                      onClick={() => setOnlyLimited((v) => !v)}
                    >
                      <span>{isEn ? 'Flash Sale' : '限量闪购'}</span>
                    </button>
                    <button
                      type="button"
                      className={`side-toggle-chip ${onlyBigDisk ? 'is-active' : ''}`}
                      aria-pressed={onlyBigDisk}
                      onClick={() => setOnlyBigDisk((v) => !v)}
                    >
                      <span>{isEn ? 'Big Disk/BW' : '大盘/大流量'}</span>
                    </button>
                  </div>
                </div>

                {/* Budget */}
                <div className="sidebar-block">
                  <div className="sidebar-section-title">
                    <span>
                      <Coins size={13} />
                      {isEn ? 'Annual Budget' : '价位预算'}
                    </span>
                  </div>
                  <div className="sidebar-price-list" role="group" aria-label="价位筛选">
                    {PRICE_BUCKETS.map((pb) => (
                      <button
                        key={pb.id}
                        type="button"
                        className={`sidebar-price-row ${priceBucket === pb.id ? 'is-active' : ''}`}
                        onClick={() => setPriceBucket(pb.id)}
                      >
                        <div className="price-row-main">
                          <span>{isEn ? pb.en : pb.zh}</span>
                          <small>{isEn ? pb.subEn : pb.subZh}</small>
                        </div>
                        <span className="side-count-badge tabular">{stats.price[pb.id] ?? 0}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Regions */}
                <div className="sidebar-block">
                  <div className="sidebar-section-title">
                    <span>
                      <Globe size={13} />
                      {isEn ? 'Regions' : '常见区域'}
                    </span>
                  </div>
                  <div className="sidebar-macro-tabs" role="group" aria-label="大区快选">
                    {[
                      ['all', isEn ? 'All' : '全部', stats.macro.all],
                      ['us', isEn ? 'US' : '美国', stats.macro.us],
                      ['apac', isEn ? 'APAC' : '亚太', stats.macro.apac],
                      ['eu', isEn ? 'EU' : '欧洲', stats.macro.eu],
                    ].map(([id, label, cnt]) => (
                      <button
                        key={id as string}
                        type="button"
                        className={macroRegion === id ? 'active' : ''}
                        onClick={() => {
                          setMacroRegion(id as typeof macroRegion);
                          setRegionFilter('all');
                        }}
                      >
                        {label as string}
                        <span className="tabular">{cnt as number}</span>
                      </button>
                    ))}
                  </div>
                  <div className="sidebar-region-grid" role="group" aria-label="热门国家与地区">
                    {REGION_BUTTONS.map((rb) => (
                      <button
                        key={rb.id}
                        type="button"
                        className={`side-region-btn ${regionFilter === rb.id ? 'is-active' : ''}`}
                        title={rb.title}
                        onClick={() => {
                          setRegionFilter((prev) => (prev === rb.id ? 'all' : rb.id));
                          setMacroRegion('all');
                        }}
                      >
                        <span className="side-region-name">{isEn ? rb.en : rb.zh}</span>
                        <span className="side-region-cnt tabular">{stats.region[rb.id] || 0}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Use Cases */}
                <div className="sidebar-block">
                  <div className="sidebar-section-title">
                    <span>
                      <Sparkles size={13} />
                      {isEn ? 'Use Cases' : '按使用用途'}
                    </span>
                  </div>
                  <div className="sidebar-route-chips" role="group" aria-label="用途筛选">
                    {USE_CASES.map((uc) => (
                      <button
                        key={uc.id}
                        type="button"
                        className={`side-route-chip ${useCase === uc.id ? 'is-active' : ''}`}
                        title={uc.title}
                        onClick={() => setUseCase(uc.id)}
                      >
                        {isEn ? uc.en : uc.zh}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Routes */}
                <div className="sidebar-block">
                  <div className="sidebar-section-title">
                    <span>
                      <Route size={13} />
                      {isEn ? 'Routes & Features' : '回国线路与特色'}
                    </span>
                  </div>
                  <div className="sidebar-route-chips" role="group" aria-label="线路筛选">
                    {ROUTE_CHIPS.map((rc) => (
                      <button
                        key={rc.id}
                        type="button"
                        className={`side-route-chip ${routeFilter === rc.id ? 'is-active' : ''}`}
                        onClick={() => setRouteFilter(rc.id)}
                      >
                        {isEn ? rc.en : rc.zh}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Providers */}
                <div className="sidebar-block is-last">
                  <div className="sidebar-section-title">
                    <span>
                      <Building2 size={13} />
                      {isEn ? 'Providers' : '常见服务商'}
                    </span>
                    {providerFilter && (
                      <button
                        type="button"
                        onClick={() => setProviderFilter('')}
                        style={{ border: 'none', background: 'none', color: 'var(--accent)', fontSize: 11.5, cursor: 'pointer' }}
                      >
                        {isEn ? 'Clear' : '清除'}
                      </button>
                    )}
                  </div>
                  <div className="sidebar-mini-filter">
                    <Search size={13} />
                    <input
                      type="search"
                      className="bare-input"
                      placeholder={isEn ? 'Filter providers...' : '搜商家名称 / 简称…'}
                      aria-label="筛选服务商"
                      value={providerSearch}
                      onChange={(e) => setProviderSearch(e.target.value)}
                    />
                  </div>
                  <div className="sidebar-provider-list" role="group" aria-label="常见服务商列表">
                    {displayedProviders.map((prov) => (
                      <button
                        key={prov.slug}
                        type="button"
                        className={`side-provider-item ${providerFilter === prov.slug ? 'is-active' : ''}`}
                        onClick={() => {
                          setProviderFilter((prev) => (prev === prov.slug ? '' : prov.slug));
                          if (section === 'providers') setSection('all');
                        }}
                      >
                        <div className="side-prov-left">
                          <ProviderLogo slug={prov.slug} name={prov.name} accentTheme={prov.accentTheme} size="xs" />
                          <span className="side-prov-name">{prov.name}</span>
                        </div>
                        <span className="side-count-badge tabular">{stats.provider[prov.slug] || 0}</span>
                      </button>
                    ))}
                  </div>
                  {activeProviders.length > 12 && (
                    <button
                      type="button"
                      className="sidebar-more-btn"
                      onClick={() => setShowAllProviders((v) => !v)}
                    >
                      {showAllProviders ? (
                        <>
                          {isEn ? 'Collapse providers' : '收起服务商列表'}
                          <ChevronUp size={13} />
                        </>
                      ) : (
                        <>
                          {isEn ? `Show all ${activeProviders.length} providers` : `加载全部 ${activeProviders.length} 家服务商`}
                          <ChevronDown size={13} />
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="sidebar-mobile-foot">
                <button
                  type="button"
                  className="app-btn sm sidebar-mobile-apply"
                  onClick={() => setMobileSidebarOpen(false)}
                >
                  {isEn ? `Show ${filteredDeals.length} Plans` : `查看 ${filteredDeals.length} 款套餐`}
                </button>
              </div>
            </aside>

            {/* Right Main Catalog Pane */}
            <div className="catalog-main-pane">
              <div className="catalog-result-bar">
                <div className="result-bar-left">
                  <button
                    type="button"
                    className="mobile-filter-trigger"
                    onClick={() => setMobileSidebarOpen(true)}
                  >
                    <Filter size={13} />
                    <span>{isEn ? 'Filter' : '筛选'}</span>
                  </button>

                  <div className="result-bar-right section-seg-switch" role="group" aria-label="套餐与商家视图切换">
                    <button
                      type="button"
                      className={`sort-pill-btn ${section === 'all' ? 'is-active' : ''}`}
                      onClick={() => setSection('all')}
                    >
                      {isEn ? 'All' : '全部'}
                      <span className="seg-inline-cnt tabular">{stats.total}</span>
                    </button>
                    <button
                      type="button"
                      className={`sort-pill-btn ${section === 'black_friday' ? 'is-active' : ''}`}
                      onClick={() => setSection('black_friday')}
                    >
                      <Flame size={12.5} />
                      {isEn ? 'Black Friday' : '黑五会场'}
                      <span className="seg-inline-cnt tabular">{stats.bf}</span>
                    </button>
                    <button
                      type="button"
                      className={`sort-pill-btn is-xmas-pill ${section === 'xmas_1212' ? 'is-active' : ''}`}
                      onClick={() => setSection('xmas_1212')}
                    >
                      <Snowflake size={12.5} />
                      {isEn ? 'Xmas / 12.12' : '圣诞 / 双12'}
                      <span className="seg-inline-cnt tabular">{stats.xmas}</span>
                    </button>
                    <button
                      type="button"
                      className={`sort-pill-btn ${section === 'evergreen' ? 'is-active' : ''}`}
                      onClick={() => setSection('evergreen')}
                    >
                      {isEn ? 'Evergreen' : '常驻精选'}
                      <span className="seg-inline-cnt tabular">{stats.evergreen}</span>
                    </button>
                    <button
                      type="button"
                      className={`sort-pill-btn ${section === 'providers' ? 'is-active' : ''}`}
                      onClick={() => setSection('providers')}
                    >
                      <Building2 size={12.5} />
                      {isEn ? 'Providers' : '商家目录'}
                      <span className="seg-inline-cnt tabular">{activeProviders.length}</span>
                    </button>
                  </div>

                  {section !== 'providers' && (
                    <div className="result-bar-right stock-seg-switch" role="group" aria-label="库存状态区分">
                      <button
                        type="button"
                        className={`sort-pill-btn stock-filter-pill is-instock-pill ${stockFilter === 'in_stock' ? 'is-active' : ''}`}
                        onClick={() => setStockFilter((s) => (s === 'in_stock' ? 'all' : 'in_stock'))}
                      >
                        <span className="stock-dot-ind is-ok" aria-hidden="true" />
                        {isEn ? 'In Stock' : '有货'}
                        <span className="seg-inline-cnt tabular">{stats.inStock}</span>
                      </button>
                      <button
                        type="button"
                        className={`sort-pill-btn stock-filter-pill is-oos-pill ${stockFilter === 'out_of_stock' ? 'is-active' : ''}`}
                        onClick={() => setStockFilter((s) => (s === 'out_of_stock' ? 'all' : 'out_of_stock'))}
                      >
                        <span className="stock-dot-ind is-oos" aria-hidden="true" />
                        {isEn ? 'OOS' : '缺货'}
                        <span className="seg-inline-cnt tabular">{stats.oos}</span>
                      </button>
                    </div>
                  )}
                </div>

                {section !== 'providers' && (
                  <div className="result-bar-controls">
                    <div className="result-bar-right" role="group" aria-label="排序方式">
                      <button
                        type="button"
                        className={`sort-pill-btn ${sortBy === 'latest' ? 'is-active' : ''}`}
                        onClick={() => setSortBy('latest')}
                      >
                        {isEn ? 'Latest' : '最新上架'}
                      </button>
                      <button
                        type="button"
                        className={`sort-pill-btn ${sortBy === 'score' ? 'is-active' : ''}`}
                        onClick={() => setSortBy('score')}
                      >
                        {isEn ? 'Top Score' : '高分优先'}
                      </button>
                      <button
                        type="button"
                        className={`sort-pill-btn ${sortBy === 'price_asc' || sortBy === 'price_desc' ? 'is-active' : ''}`}
                        onClick={() => setSortBy((s) => (s === 'price_asc' ? 'price_desc' : 'price_asc'))}
                        title="按价格排序（点击切换升序/降序）"
                      >
                        <span>{isEn ? 'Price' : '价格'}</span>
                        <ArrowUpDown size={12} />
                      </button>
                    </div>

                    <div className="view-mode-switch" role="group" aria-label="展示样式切换">
                      <button
                        type="button"
                        className={`view-mode-btn ${viewMode === 'card' ? 'is-active' : ''}`}
                        onClick={() => setViewMode('card')}
                        title="切换为卡片网格视图"
                      >
                        <LayoutGrid size={13} />
                        <span>{isEn ? 'Cards' : '卡片'}</span>
                      </button>
                      <button
                        type="button"
                        className={`view-mode-btn ${viewMode === 'list' ? 'is-active' : ''}`}
                        onClick={() => setViewMode('list')}
                        title="切换为紧凑对比列表视图"
                      >
                        <List size={13} />
                        <span>{isEn ? 'List' : '列表'}</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Providers Directory Subview */}
              {section === 'providers' ? (
                <section className="vps-bento-grid" aria-label="商家档案目录">
                  {activeProviders.map((prov) => {
                    const prof = providerProfiles[prov.slug];
                    const risk = RISK_BADGE_LABELS[prof?.riskLevel || 'tier_b'] || RISK_BADGE_LABELS.tier_b;
                    const vType = VENDOR_TYPE_LABELS[prof?.vendorType || ''];
                    return (
                      <article key={prov.slug} className={`vps-bento-card theme-glow-${prov.accentTheme || 'slate'}`}>
                        <div className="bento-card-upper">
                          <div className="bento-card-top">
                            <div className="bento-brand-group">
                              <ProviderLogo slug={prov.slug} name={prov.name} accentTheme={prov.accentTheme} size="md" />
                              <div className="bento-brand-text">
                                <div className="bento-brand-row1">
                                  <Link
                                    href={`/providers/${prov.slug}/`}
                                    className="bento-vendor-name"
                                    style={{ color: 'inherit', textDecoration: 'none' }}
                                  >
                                    {prov.name}
                                  </Link>
                                  {prof?.reputationScore && (
                                    <span className="bento-inline-score tabular">★ {prof.reputationScore.toFixed(1)}</span>
                                  )}
                                </div>
                                <div className="bento-brand-row2">
                                  {prof?.foundedYear && <span className="bento-region-text">{prof.foundedYear}年创立</span>}
                                  {vType && (
                                    <>
                                      <span className="bento-meta-dot">·</span>
                                      <span className="bento-region-text">{isEn ? vType.en : vType.zh}</span>
                                    </>
                                  )}
                                </div>
                              </div>
                            </div>
                            <span
                              className={`route-badge sm ${prof?.riskLevel === 'caution' ? 'tone-rose' : prof?.riskLevel === 'tier_s' ? 'tone-pine' : 'tone-ocean'}`}
                            >
                              {isEn ? risk.en : risk.zh}
                            </span>
                          </div>
                          <p style={{ fontSize: 12.5, lineHeight: 1.55, color: 'var(--ink-2)', margin: '8px 0' }}>
                            {prof?.tagline || (prov.tags || []).join(' · ') || '海外高性价比 VPS 服务商'}
                          </p>
                        </div>
                        <div className="bento-card-foot">
                          <span className="tabular" style={{ fontSize: 12.5, color: 'var(--muted)' }}>
                            <Tag size={12} style={{ verticalAlign: -2, marginRight: 4 }} />
                            收录 <strong style={{ color: 'var(--ink)' }}>{stats.provider[prov.slug] || 0}</strong> 款套餐
                          </span>
                          <div style={{ display: 'flex', gap: 6 }}>
                            <button
                              type="button"
                              className="stayhere-pref-btn"
                              onClick={() => {
                                setProviderFilter(prov.slug);
                                setSection('all');
                              }}
                            >
                              {isEn ? 'Filter Plans' : '筛其套餐'}
                            </button>
                            <Link href={`/providers/${prov.slug}/`} className="app-btn bento-cta-btn">
                              {isEn ? 'Profile' : '商家档案'}
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </section>
              ) : filteredDeals.length === 0 ? (
                <div className="vps-list-panel" style={{ padding: '48px 20px', textAlign: 'center' }}>
                  <div style={{ fontSize: 16, fontWeight: 750, marginBottom: 8 }}>
                    {isEn ? 'No matching VPS plans found' : '当前筛选条件下暂无匹配套餐'}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 14 }}>
                    {isEn ? 'Try clearing one or more filters to explore all 373 deals.' : '尝试放宽地区、预算或线路条件，探索全部 373 款实时特惠。'}
                  </p>
                  <button type="button" className="app-btn" onClick={resetAllFilters}>
                    {isEn ? 'Reset All Filters' : '重置全部筛选'}
                  </button>
                </div>
              ) : (
                <>
                  {viewMode === 'card' ? (
                    <section className="vps-bento-grid" aria-label="VPS 规格卡片网格">
                      {filteredDeals.slice(0, visibleCount).map((deal) => (
                        <DealBentoCard key={deal.id} deal={deal} onQuickView={setQuickViewDeal} />
                      ))}
                    </section>
                  ) : (
                    <section className="vps-list-panel" style={{ overflowX: 'auto' }} aria-label="VPS 紧凑对比列表">
                      {filteredDeals.slice(0, visibleCount).map((deal) => (
                        <DealCompactRow key={deal.id} deal={deal} onQuickView={setQuickViewDeal} />
                      ))}
                    </section>
                  )}

                  {filteredDeals.length > visibleCount && (
                    <div style={{ textAlign: 'center', marginTop: 20 }}>
                      <button
                        type="button"
                        className="app-btn"
                        onClick={() => setVisibleCount((c) => c + 48)}
                      >
                        {isEn
                          ? `Load More (${filteredDeals.length - visibleCount} remaining)`
                          : `加载更多套餐（剩余 ${filteredDeals.length - visibleCount} 款）`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {activeTab === 'airports' && <AirportsTab />}
        {activeTab === 'clients' && <ClientsTab />}
        {activeTab === 'guide' && <GuideTab />}
        {activeTab === 'rebates' && <RebatesTab />}
        {activeTab === 'benchmarks' && <BenchmarksClient />}
        {activeTab === 'rankings' && <RankingsClient />}
      </main>

      <SiteFooter />
      <DealQuickViewModal deal={quickViewDeal} onClose={() => setQuickViewDeal(null)} />
    </div>
  );
}
