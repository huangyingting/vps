'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Activity, Copy, ExternalLink, Search, ShieldCheck } from 'lucide-react';
import {
  benchmarksData,
  formatCycle,
  formatPrice,
  getCompactRouteBadge,
  getRegionLabel,
} from '@/lib/data';
import type { CarrierMetric } from '@/lib/types';
import { ProviderLogo } from './BrandMark';
import { useApp } from './AppContext';

function latencyTone(ms?: number | null): string {
  if (!ms || ms <= 0) return 'var(--muted)';
  if (ms <= 90) return '#059669';
  if (ms <= 165) return '#0284c7';
  if (ms <= 220) return '#d97706';
  return '#dc2626';
}

function MetricCell({ metric }: { metric?: CarrierMetric | null }) {
  if (!metric || !metric.avgMs) {
    return <span style={{ color: 'var(--muted)' }}>—</span>;
  }
  return (
    <div className="tabular" style={{ lineHeight: 1.3 }}>
      <div style={{ fontWeight: 750, color: latencyTone(metric.avgMs) }}>{Math.round(metric.avgMs)} ms</div>
      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
        {typeof metric.lossPct === 'number' ? `${metric.lossPct.toFixed(1)}% 丢包` : ''}
        {typeof metric.jitterMs === 'number' ? ` · ±${Math.round(metric.jitterMs)}ms` : ''}
      </div>
    </div>
  );
}

export function BenchmarksClient() {
  const { isEn, copyText } = useApp();
  const [query, setQuery] = useState('');
  const [region, setRegion] = useState('all');
  const [sortBy, setSortBy] = useState<'score' | 'ct' | 'cu' | 'cm' | 'price'>('score');

  const regions = useMemo(() => {
    const s = new Set<string>();
    benchmarksData.board.forEach((b) => s.add(b.regionGroup));
    return ['all', ...Array.from(s)];
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return benchmarksData.board
      .filter((b) => {
        if (region !== 'all' && b.regionGroup !== region) return false;
        if (!q) return true;
        return [b.providerName, b.dealTitle, b.nodeName, b.location, b.routeType, b.targetIp, b.intel?.asn, b.intel?.org]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => {
        if (sortBy === 'ct') return (a.ct?.avgMs || 9999) - (b.ct?.avgMs || 9999);
        if (sortBy === 'cu') return (a.cu?.avgMs || 9999) - (b.cu?.avgMs || 9999);
        if (sortBy === 'cm') return (a.cm?.avgMs || 9999) - (b.cm?.avgMs || 9999);
        if (sortBy === 'price') return (a.price || 9999) - (b.price || 9999);
        return (b.score || 0) - (a.score || 0);
      });
  }, [query, region, sortBy]);

  return (
    <div style={{ maxWidth: 1360, margin: '0 auto', padding: '18px 20px 56px' }}>
      <section className="vps-list-panel" style={{ padding: '18px 20px', marginBottom: 16 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 850, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={20} style={{ color: 'var(--accent)' }} />
              {isEn
                ? `VPS 3-Network Independent Probe Benchmarks (${benchmarksData.board.length} Nodes)`
                : `热门 VPS 独立探针网络实测榜 (${benchmarksData.board.length} 个实测节点)`}
            </h1>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
              {isEn
                ? 'Live TCP latency, jitter, packet loss across China Telecom (CT), Unicom (CU), Mobile (CM), plus ASN & IP risk scores.'
                : '基于商家官方测试 IP 的电信 / 联通 / 移动三网真实 TCP 延迟、抖动、丢包率、ASN 归属与 IP 欺诈风险评分。'}
            </p>
          </div>
          <div className="sidebar-search-box" style={{ width: 260 }}>
            <Search size={14} />
            <input
              type="search"
              className="bare-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={isEn ? 'Search provider, IP, ASN, node...' : '搜商家 / 测试 IP / ASN / 机房…'}
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 14 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {regions.map((r) => (
              <button
                key={r}
                type="button"
                className={`side-route-chip ${region === r ? 'is-active' : ''}`}
                onClick={() => setRegion(r)}
              >
                {r === 'all' ? (isEn ? 'All Regions' : '全部地区') : getRegionLabel(r, isEn)}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {[
              ['score', isEn ? 'Top Score' : '综合评分'],
              ['ct', isEn ? 'Telecom' : '电信最低延迟'],
              ['cu', isEn ? 'Unicom' : '联通最低延迟'],
              ['cm', isEn ? 'Mobile' : '移动最低延迟'],
              ['price', isEn ? 'Price' : '价格低到高'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                className={`sort-pill-btn ${sortBy === k ? 'is-active' : ''}`}
                onClick={() => setSortBy(k as typeof sortBy)}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="vps-list-panel" style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
              <th style={{ padding: '11px 12px', width: 46 }}>#</th>
              <th style={{ padding: '11px 12px', minWidth: 230 }}>{isEn ? 'Provider & Node' : '商家 · 机房节点'}</th>
              <th style={{ padding: '11px 12px', minWidth: 130 }}>{isEn ? 'Test IP / ASN' : '测试 IP / ASN'}</th>
              <th style={{ padding: '11px 12px', minWidth: 105 }}>{isEn ? 'Telecom (CT)' : '电信 (CT)'}</th>
              <th style={{ padding: '11px 12px', minWidth: 105 }}>{isEn ? 'Unicom (CU)' : '联通 (CU)'}</th>
              <th style={{ padding: '11px 12px', minWidth: 105 }}>{isEn ? 'Mobile (CM)' : '移动 (CM)'}</th>
              <th style={{ padding: '11px 12px', minWidth: 110 }}>{isEn ? 'IP Risk' : 'IP 性质 / 风险'}</th>
              <th style={{ padding: '11px 12px', minWidth: 90 }}>{isEn ? 'Score' : '实测分'}</th>
              <th style={{ padding: '11px 12px', minWidth: 110 }}>{isEn ? 'Price' : '套餐参考价'}</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b, idx) => {
              const rt = getCompactRouteBadge(b.routeType);
              return (
                <tr key={`${b.dealSlug}-${b.targetIp}-${idx}`} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '11px 12px', fontWeight: 750, color: 'var(--muted)' }} className="tabular">
                    {idx + 1}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                      <ProviderLogo slug={b.providerSlug} name={b.providerName} accentTheme={b.providerAccentTheme} size="sm" />
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <Link
                            href={`/deals/${b.dealSlug}/`}
                            style={{ fontWeight: 750, color: 'var(--ink)', textDecoration: 'none' }}
                          >
                            {b.providerName}
                          </Link>
                          <span className={`route-badge sm ${rt.tone}`}>{rt.label}</span>
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                          {getRegionLabel(b.regionGroup, isEn)} · {b.nodeName}
                        </div>
                        {b.verdictZh && (
                          <div style={{ fontSize: 11.5, color: 'var(--ink-2)', marginTop: 2 }}>
                            {isEn ? b.verdictEn || b.verdictZh : b.verdictZh}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <button
                      type="button"
                      onClick={() => copyText(b.targetIp, '测试 IP')}
                      className="mono"
                      title="点击复制测试 IP"
                      style={{
                        border: 'none',
                        background: 'var(--surface)',
                        padding: '3px 7px',
                        borderRadius: 6,
                        fontSize: 12,
                        color: 'var(--ink)',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                      }}
                    >
                      <span>{b.targetIp}</span>
                      <Copy size={11} />
                    </button>
                    {b.intel?.asn && (
                      <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 3 }}>
                        {b.intel.asn} {b.intel.org ? `· ${b.intel.org.slice(0, 22)}` : ''}
                      </div>
                    )}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <MetricCell metric={b.ct} />
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <MetricCell metric={b.cu} />
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <MetricCell metric={b.cm} />
                  </td>
                  <td style={{ padding: '11px 12px', fontSize: 12 }}>
                    {b.intel ? (() => {
                      const purity = (b.intel as { purity?: { isNative?: boolean; riskScore?: number; riskLevel?: string }; ipType?: string; isResidential?: boolean; isNative?: boolean; riskScore?: number }).purity;
                      const ipType = ((b.intel as { ipType?: string }).ipType || '').toLowerCase();
                      const isResi = Boolean(b.intel.isResidential) || ipType === 'residential' || ipType === 'isp';
                      const isNative = Boolean(purity?.isNative ?? b.intel.isNative);
                      const riskScore = typeof purity?.riskScore === 'number' ? purity.riskScore : b.intel.riskScore;
                      return (
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 650 }}>
                            <ShieldCheck size={12} style={{ color: 'var(--accent)' }} />
                            <span>
                              {isResi
                                ? isEn ? 'Residential / ISP' : '家宽 / ISP'
                                : isNative
                                  ? isEn ? 'Native IP' : '原生 IP'
                                  : isEn ? 'Broadcast / DC' : '广播 / 机房'}
                            </span>
                          </div>
                          {typeof riskScore === 'number' && (
                            <div style={{ fontSize: 11, color: riskScore <= 15 ? '#059669' : riskScore <= 45 ? '#d97706' : '#dc2626' }} className="tabular">
                              {isEn ? `Risk ${riskScore}%` : `风险 ${riskScore}%`}
                            </div>
                          )}
                        </div>
                      );
                    })() : (
                      <span style={{ color: 'var(--muted)' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <span
                      className="tabular"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        minWidth: 38,
                        padding: '4px 8px',
                        borderRadius: 8,
                        fontWeight: 800,
                        fontSize: 13,
                        background: b.score >= 80 ? 'var(--positive-bg)' : 'var(--surface)',
                        color: b.score >= 80 ? 'var(--positive-ink)' : 'var(--ink)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      {b.score}
                    </span>
                  </td>
                  <td style={{ padding: '11px 12px' }}>
                    <div className="tabular" style={{ fontWeight: 750, color: 'var(--accent)' }}>
                      {formatPrice(b.price, b.currency)}
                      <span style={{ fontSize: 11, color: 'var(--muted)' }}>{formatCycle(b.billingCycle, isEn)}</span>
                    </div>
                    <Link
                      href={`/deals/${b.dealSlug}/`}
                      style={{
                        fontSize: 11.5,
                        color: 'var(--ink-2)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 3,
                        marginTop: 2,
                      }}
                    >
                      <span>{isEn ? 'Plan' : '看套餐'}</span>
                      <ExternalLink size={10.5} />
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
