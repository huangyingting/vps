'use client';

import React, { useMemo, useState } from 'react';
import { Copy, ExternalLink, Search, Star, Wind } from 'lucide-react';
import { airports, formatCycle, formatPrice } from '@/lib/data';
import { VpnLogo } from './BrandMark';
import { useApp } from './AppContext';

const LINE_TYPE_LABELS: Record<string, { zh: string; en: string }> = {
  all: { zh: '全部线路', en: 'All Lines' },
  iepl: { zh: 'IEPL / IPLC 专线', en: 'IEPL / IPLC' },
  bgp: { zh: 'BGP 中转', en: 'BGP Relay' },
  payg: { zh: '按量不限时', en: 'Pay-As-You-Go' },
  vpn: { zh: '国际老牌 VPN', en: 'Global VPN' },
  direct: { zh: '海外直连', en: 'Direct' },
};

function formatProtocols(protocols?: string | string[]): string {
  if (!protocols) return '-';
  if (Array.isArray(protocols)) return protocols.slice(0, 2).join(' / ') || '-';
  return protocols;
}

export function AirportsTab() {
  const { isEn, copyText } = useApp();
  const [query, setQuery] = useState('');
  const [lineFilter, setLineFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'score' | 'price'>('score');

  const lineTypes = useMemo(() => {
    const s = new Set<string>();
    airports.forEach((a) => {
      if (a.lineType) s.add(a.lineType);
    });
    return ['all', ...Array.from(s)];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return airports
      .filter((a) => {
        if (lineFilter !== 'all' && a.lineType !== lineFilter) return false;
        if (!q) return true;
        const protoText = Array.isArray(a.protocols) ? a.protocols.join(' ') : a.protocols || '';
        return [a.name, a.lineBadge, a.lineType, a.description, protoText, ...(a.tags || [])]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'price') return (a.monthlyPriceCny || 999) - (b.monthlyPriceCny || 999);
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return (b.recommendScore || 0) - (a.recommendScore || 0);
      });
  }, [query, lineFilter, sortBy]);

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', padding: '18px 20px 48px' }}>
      <div
        className="vps-list-panel"
        style={{
          padding: '16px 18px',
          marginBottom: 16,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div>
          <h2 style={{ fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Wind size={18} style={{ color: 'var(--accent)' }} />
            {isEn ? `Curated IEPL / IPLC Proxy & VPN Providers (${airports.length})` : `精选专线机场 / VPN 导航 (${airports.length} 家)`}
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>
            {isEn
              ? 'IEPL/IPLC dedicated lines, Anycast direct routes, pay-as-you-go & high-traffic plans with verified promo codes.'
              : '严选 IEPL / IPLC 专线、中转直连与高性价比按量不限时机场，支持 Clash / Shadowrocket / sing-box 一键订阅。'}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="sidebar-search-box" style={{ width: 230 }}>
            <Search size={14} />
            <input
              type="search"
              className="bare-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isEn ? 'Search VPN / IEPL / protocol...' : '搜机场名 / 专线 / 协议 / 标签…'}
            />
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              type="button"
              className={`sort-pill-btn ${sortBy === 'score' ? 'is-active' : ''}`}
              onClick={() => setSortBy('score')}
            >
              {isEn ? 'Top Rated' : '口碑推荐'}
            </button>
            <button
              type="button"
              className={`sort-pill-btn ${sortBy === 'price' ? 'is-active' : ''}`}
              onClick={() => setSortBy('price')}
            >
              {isEn ? 'Lowest Price' : '月价从低到高'}
            </button>
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {lineTypes.map((lt) => {
          const meta = LINE_TYPE_LABELS[lt];
          const label = meta ? (isEn ? meta.en : meta.zh) : lt;
          return (
            <button
              key={lt}
              type="button"
              className={`side-route-chip ${lineFilter === lt ? 'is-active' : ''}`}
              onClick={() => setLineFilter(lt)}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="vps-bento-grid">
        {filtered.map((a) => (
          <article key={a.id} className={`vps-bento-card theme-glow-${a.accentTheme || 'ocean'}`}>
            <div className="bento-card-upper">
              <div className="bento-card-top">
                <div className="bento-brand-group">
                  <VpnLogo slug={a.slug} name={a.name} accentTheme={a.accentTheme} size="md" />
                  <div className="bento-brand-text">
                    <div className="bento-brand-row1">
                      <span className="bento-vendor-name">{a.name}</span>
                      <span className="bento-inline-score tabular">
                        <Star size={11} fill="currentColor" />
                        {(a.recommendScore || 4.5).toFixed(1)}
                      </span>
                    </div>
                    <div className="bento-brand-row2">
                      <span className="route-badge sm tone-pine">{a.lineBadge || a.lineType}</span>
                    </div>
                  </div>
                </div>
                {a.isPinned && (
                  <span className="bento-status-pill is-live">
                    <i className="bento-status-dot" />
                    <span className="bento-status-text">{isEn ? 'Featured' : '站长推荐'}</span>
                  </span>
                )}
              </div>

              <p style={{ fontSize: 12.5, lineHeight: 1.55, color: 'var(--ink-2)', margin: '8px 0' }}>
                {a.description}
              </p>

              <div className="bento-spec-strip tabular">
                <div className="bento-spec-pill">
                  <strong className="bento-spec-val">{a.trafficLabel || '-'}</strong>
                  <span className="bento-spec-label">{isEn ? 'Traffic' : '流量规格'}</span>
                </div>
                <div className="bento-spec-pill">
                  <strong className="bento-spec-val">{a.peakSpeed || '-'}</strong>
                  <span className="bento-spec-label">{isEn ? 'Peak Speed' : '峰值速率'}</span>
                </div>
                <div className="bento-spec-pill">
                  <strong className="bento-spec-val">{a.deviceLimit || '-'}</strong>
                  <span className="bento-spec-label">{isEn ? 'Devices' : '设备数'}</span>
                </div>
                <div className="bento-spec-pill">
                  <strong className="bento-spec-val" title={formatProtocols(a.protocols)}>
                    {formatProtocols(a.protocols)}
                  </strong>
                  <span className="bento-spec-label">{isEn ? 'Protocols' : '支持协议'}</span>
                </div>
              </div>

              {a.tags?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginTop: 8 }}>
                  {a.tags.slice(0, 5).map((tag) => (
                    <span key={tag} className="route-badge sm tone-slate">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="bento-card-foot">
              <div className="bento-price-group">
                <div className="bento-price-main tabular">
                  <span className="bento-price-num">{formatPrice(a.startingPrice, a.currency)}</span>
                  <span className="price-unit">{formatCycle(a.billingCycle, isEn)}</span>
                </div>
                <div className="bento-price-sub">
                  <span className="tabular">≈¥{Math.round(a.monthlyPriceCny || a.startingPrice)}/月起</span>
                </div>
              </div>

              <div className="bento-action-group">
                {a.promoCode && (
                  <button
                    type="button"
                    className="bento-ticket-code mono"
                    onClick={() => copyText(a.promoCode!, isEn ? 'promo code' : '机场优惠码')}
                  >
                    <span className="compact-code-text">{a.promoCode}</span>
                    <Copy size={11} />
                  </button>
                )}
                <a
                  href={a.affUrl || a.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="app-btn bento-cta-btn"
                >
                  <span>{isEn ? 'Visit' : '前往官网'}</span>
                  <ExternalLink size={12.5} />
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
