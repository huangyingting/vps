'use client';

import React, { useMemo, useState } from 'react';
import { Download, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import { clients, withBasePath } from '@/lib/data';
import { useApp } from './AppContext';

const PLATFORMS = [
  { id: 'all', zh: '全部平台', en: 'All Platforms' },
  { id: 'windows', zh: 'Windows', en: 'Windows' },
  { id: 'macos', zh: 'macOS', en: 'macOS' },
  { id: 'ios', zh: 'iOS', en: 'iOS' },
  { id: 'android', zh: 'Android', en: 'Android' },
  { id: 'openwrt', zh: 'OpenWrt 软路由', en: 'OpenWrt' },
  { id: 'linux', zh: 'Linux', en: 'Linux' },
  { id: 'tvos', zh: 'Apple TV', en: 'Apple TV' },
];

const KERNELS = [
  { id: 'all', zh: '全部内核', en: 'All Cores' },
  { id: 'mihomo', zh: 'Mihomo (Clash Meta)', en: 'Mihomo' },
  { id: 'sing-box', zh: 'sing-box', en: 'sing-box' },
  { id: 'xray', zh: 'Xray / V2Ray', en: 'Xray / V2Ray' },
  { id: 'proprietary', zh: '自研核心', en: 'Proprietary' },
];

export function ClientsTab() {
  const { isEn } = useApp();
  const [platform, setPlatform] = useState('all');
  const [kernel, setKernel] = useState('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return clients.filter((c) => {
      if (platform !== 'all' && !(c.platforms || []).includes(platform)) return false;
      if (kernel !== 'all' && c.kernel !== kernel) return false;
      if (!q) return true;
      return [c.name, c.alias, c.description, c.descriptionEn, c.kernelLabel, ...(c.platforms || [])]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [platform, kernel, query]);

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
            <Download size={18} style={{ color: 'var(--accent)' }} />
            {isEn ? `All-Platform Proxy Clients Directory (${clients.length})` : `全平台代理客户端官方下载大全 (${clients.length} 款)`}
          </h2>
          <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>
            {isEn
              ? 'Verified official GitHub releases & App Store links for Windows, macOS, iOS, Android, Linux, Apple TV & OpenWrt.'
              : '仅收录官方 GitHub Releases 与正版商店地址，远离第三方钓鱼安装包。覆盖 Mihomo / sing-box / Xray 全系内核。'}
          </p>
        </div>

        <div className="sidebar-search-box" style={{ width: 250 }}>
          <Search size={14} />
          <input
            type="search"
            className="bare-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={isEn ? 'Search Clash, Shadowrocket, v2rayN...' : '搜 Clash Verge / Shadowrocket / v2rayN…'}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
        {PLATFORMS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`sort-pill-btn ${platform === p.id ? 'is-active' : ''}`}
            onClick={() => setPlatform(p.id)}
          >
            {isEn ? p.en : p.zh}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
        {KERNELS.map((k) => (
          <button
            key={k.id}
            type="button"
            className={`side-route-chip ${kernel === k.id ? 'is-active' : ''}`}
            onClick={() => setKernel(k.id)}
          >
            {isEn ? k.en : k.zh}
          </button>
        ))}
      </div>

      <div className="vps-bento-grid">
        {filtered.map((c) => (
          <article key={c.id} className="vps-bento-card">
            <div className="bento-card-upper">
              <div className="bento-card-top">
                <div className="bento-brand-group">
                  {c.logoUrl ? (
                    <span className={`provider-logo-box size-md ${c.logoStyle === 'cover' ? 'is-cover' : 'is-padded'}`}>
                      <img src={withBasePath(c.logoUrl)} alt="" width={36} height={36} loading="lazy" />
                    </span>
                  ) : (
                    <span
                      className="provider-logo-box size-md"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--accent)',
                        color: '#fff',
                        fontWeight: 800,
                        fontSize: 13,
                      }}
                    >
                      {c.monogram}
                    </span>
                  )}
                  <div className="bento-brand-text">
                    <div className="bento-brand-row1">
                      <span className="bento-vendor-name">{c.name}</span>
                      {c.recommended && (
                        <span className="route-badge sm tone-pine">{isEn ? 'Pick' : '推荐'}</span>
                      )}
                    </div>
                    <div className="bento-brand-row2">
                      <span className="bento-region-text">{c.kernelLabel}</span>
                      <span className="bento-meta-dot">·</span>
                      <span className="bento-region-text">{isEn ? c.priceLabelEn : c.priceLabel}</span>
                    </div>
                  </div>
                </div>
                {c.isOpenSource && (
                  <span className="bento-status-pill is-live" title="Open Source">
                    <ShieldCheck size={11} />
                    <span className="bento-status-text">{isEn ? 'OSS' : '开源'}</span>
                  </span>
                )}
              </div>

              <div style={{ fontSize: 12, fontWeight: 650, color: 'var(--accent)', marginTop: 6 }}>{c.alias}</div>
              <p style={{ fontSize: 12.5, lineHeight: 1.55, color: 'var(--ink-2)', margin: '6px 0 10px' }}>
                {isEn ? c.descriptionEn : c.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                {(c.platforms || []).map((pl) => (
                  <span key={pl} className="route-badge sm tone-slate">
                    {pl}
                  </span>
                ))}
              </div>
            </div>

            <div className="bento-card-foot">
              <div className="tabular" style={{ fontSize: 12, color: 'var(--muted)' }}>
                <strong style={{ color: 'var(--ink)' }}>{c.starsOrMetric}</strong>{' '}
                <span>{isEn ? c.metricLabelEn : c.metricLabel}</span>
              </div>
              <a
                href={c.downloadUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="app-btn bento-cta-btn"
              >
                <span>{isEn ? 'Official Download' : '官方下载'}</span>
                <ExternalLink size={12.5} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
