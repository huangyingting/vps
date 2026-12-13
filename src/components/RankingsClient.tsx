'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Award, ShieldAlert, Star, Trophy, Zap } from 'lucide-react';
import {
  formatCycle,
  formatPrice,
  getAnnualCny,
  getCompactRouteBadge,
  getRegionLabel,
  rankingsData,
  RISK_BADGE_LABELS,
} from '@/lib/data';
import { ProviderLogo } from './BrandMark';
import { useApp } from './AppContext';

type BoardKey = 'reputation' | 'cn_opt' | 'value_deals' | 'low_latency' | 'caution';

export function RankingsClient() {
  const { isEn } = useApp();
  const [board, setBoard] = useState<BoardKey>('reputation');

  const topProviders = useMemo(() => {
    const list = [...rankingsData.providers] as Array<
      (typeof rankingsData.providers)[number] & {
        inStockDeals?: number;
        totalDeals?: number;
        avgBenchScore?: number | null;
        scores?: { overall?: number; cn_route?: number; value?: number; native_ip?: number; veteran?: number };
      }
    >;
    if (board === 'caution') {
      return list
        .filter((p) => p.riskLevel === 'caution')
        .sort((a, b) => (a.reputationScore || 5) - (b.reputationScore || 5));
    }
    if (board === 'cn_opt') {
      return list
        .filter((p) => p.vendorType === 'cn_optimized' || p.vendorType === 'isp_residential')
        .sort((a, b) => (b.scores?.cn_route ?? b.scores?.overall ?? b.reputationScore ?? 0) - (a.scores?.cn_route ?? a.scores?.overall ?? a.reputationScore ?? 0));
    }
    return list
      .filter((p) => p.riskLevel !== 'caution')
      .sort((a, b) => (b.scores?.overall ?? b.compositeScore ?? b.reputationScore ?? 0) - (a.scores?.overall ?? a.compositeScore ?? a.reputationScore ?? 0));
  }, [board]);

  const topDeals = useMemo(() => {
    const inStock = (rankingsData.deals as Array<
      (typeof rankingsData.deals)[number] & {
        benchScore?: number | null;
        annualizedCny?: number | null;
        threeIspAvgMs?: number | null;
        scores?: { hot?: number; speed?: number; budget?: number };
      }
    >).filter((d) => d.stockStatus !== 'out_of_stock');
    if (board === 'low_latency') {
      return inStock
        .filter((d) => typeof (d.benchScore ?? d.probeScore) === 'number' && (d.benchScore ?? d.probeScore ?? 0) > 0)
        .sort((a, b) => ((b.benchScore ?? b.probeScore) || 0) - ((a.benchScore ?? a.probeScore) || 0))
        .slice(0, 40);
    }
    return inStock
      .sort((a, b) => {
        const aCny = a.annualizedCny || a.annualPriceCny || getAnnualCny(a);
        const bCny = b.annualizedCny || b.annualPriceCny || getAnnualCny(b);
        const aVal = (a.recommendScore || 4) * 30 - Math.min(40, aCny / 12);
        const bVal = (b.recommendScore || 4) * 30 - Math.min(40, bCny / 12);
        return bVal - aVal;
      })
      .slice(0, 40);
  }, [board]);

  const isDealBoard = board === 'value_deals' || board === 'low_latency';

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', padding: '18px 20px 56px' }}>
      <section className="vps-list-panel" style={{ padding: '20px 22px', marginBottom: 16 }}>
        <h1 style={{ fontSize: 20, fontWeight: 850, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Trophy size={20} style={{ color: 'var(--accent)' }} />
          {isEn ? '2026 Overseas VPS Providers & Plans Rankings' : '2026 海外 VPS 厂家与套餐实测排行榜'}
        </h1>
        <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
          {isEn
            ? `Aggregated from ${rankingsData.summary.totalProviders} providers, ${rankingsData.summary.totalInStockDeals} in-stock plans, and ${rankingsData.summary.probedDeals} probed nodes.`
            : `基于 ${rankingsData.summary.totalProviders} 家收录厂家、${rankingsData.summary.totalInStockDeals} 款在售套餐与 ${rankingsData.summary.probedProviders} 家三网真实探针动态评定。`}
        </p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 14 }}>
          {[
            ['reputation', isEn ? 'Provider Reputation' : '厂家综合口碑榜', <Award key="a" size={13} />],
            ['cn_opt', isEn ? 'CN-Optimized Hosts' : '三网精品线路厂家榜', <Zap key="z" size={13} />],
            ['value_deals', isEn ? 'Best Value Plans' : '百元高性价比套餐榜', <Star key="s" size={13} />],
            ['low_latency', isEn ? 'Lowest Latency Plans' : '三网探针低延迟榜', <Trophy key="t" size={13} />],
            ['caution', isEn ? 'Caution / Blacklist' : '重度避坑预警榜', <ShieldAlert key="c" size={13} />],
          ].map(([key, label, icon]) => (
            <button
              key={key as string}
              type="button"
              className={`sort-pill-btn ${board === key ? 'is-active' : ''}`}
              onClick={() => setBoard(key as BoardKey)}
            >
              {icon}
              <span>{label as string}</span>
            </button>
          ))}
        </div>
      </section>

      {!isDealBoard ? (
        <div className="vps-list-panel" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                <th style={{ padding: '11px 12px', width: 52 }}>排名</th>
                <th style={{ padding: '11px 12px', minWidth: 240 }}>服务商</th>
                <th style={{ padding: '11px 12px', minWidth: 140 }}>阵营与年限</th>
                <th style={{ padding: '11px 12px', minWidth: 130 }}>风险评级</th>
                <th style={{ padding: '11px 12px', minWidth: 90 }}>口碑分</th>
                <th style={{ padding: '11px 12px', minWidth: 90 }}>在售套餐</th>
                <th style={{ padding: '11px 12px', minWidth: 110 }}>实测探针</th>
              </tr>
            </thead>
            <tbody>
              {topProviders.map((p, idx) => {
                const risk = RISK_BADGE_LABELS[p.riskLevel || 'tier_b'] || RISK_BADGE_LABELS.tier_b;
                return (
                  <tr key={p.slug} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '11px 12px', fontWeight: 800, color: idx < 3 ? 'var(--accent)' : 'var(--muted)' }} className="tabular">
                      #{idx + 1}
                    </td>
                    <td style={{ padding: '11px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <ProviderLogo slug={p.slug} name={p.name} accentTheme={p.accentTheme} size="sm" />
                        <div>
                          <Link
                            href={`/providers/${p.slug}/`}
                            style={{ fontWeight: 750, color: 'var(--ink)', textDecoration: 'none' }}
                          >
                            {p.name}
                          </Link>
                          {p.tagline && (
                            <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 2, maxWidth: 380 }}>
                              {p.tagline}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '11px 12px', fontSize: 12 }}>
                      <div>{isEn ? p.vendorTypeLabelEn || p.vendorTypeLabel : p.vendorTypeLabel}</div>
                      {p.foundedYear && (
                        <div style={{ color: 'var(--muted)', marginTop: 2 }}>
                          {p.foundedYear}年创立 ({p.yearsOperating || Math.max(1, 2026 - p.foundedYear)}年)
                        </div>
                      )}
                    </td>
                    <td style={{ padding: '11px 12px' }}>
                      <span
                        className={`route-badge sm ${p.riskLevel === 'caution' ? 'tone-rose' : p.riskLevel === 'tier_s' ? 'tone-pine' : 'tone-ocean'}`}
                      >
                        {isEn ? p.riskBadgeLabelEn || risk.en : p.riskBadgeLabel || risk.zh}
                      </span>
                    </td>
                    <td style={{ padding: '11px 12px', fontWeight: 800, color: 'var(--accent)' }} className="tabular">
                      {typeof p.reputationScore === 'number' ? p.reputationScore.toFixed(1) : '4.2'}
                    </td>
                    <td style={{ padding: '11px 12px' }} className="tabular">
                      {p.inStockDeals ?? p.inStockCount ?? p.totalDeals ?? p.dealCount ?? 0} 款
                    </td>
                    <td style={{ padding: '11px 12px' }} className="tabular">
                      {typeof (p.avgBenchScore ?? p.probeScore) === 'number' ? (
                        <span style={{ fontWeight: 750 }}>{Math.round((p.avgBenchScore ?? p.probeScore)!)} 分</span>
                      ) : (
                        <span style={{ color: 'var(--muted)' }}>—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="vps-list-panel" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                <th style={{ padding: '11px 12px', width: 52 }}>排名</th>
                <th style={{ padding: '11px 12px', minWidth: 260 }}>套餐名称</th>
                <th style={{ padding: '11px 12px', minWidth: 130 }}>地区 / 线路</th>
                <th style={{ padding: '11px 12px', minWidth: 170 }}>核心配置</th>
                <th style={{ padding: '11px 12px', minWidth: 120 }}>价格</th>
                <th style={{ padding: '11px 12px', minWidth: 110 }}>评分 / 探针</th>
              </tr>
            </thead>
            <tbody>
              {topDeals.map((d, idx) => {
                const rt = getCompactRouteBadge(d.routeType);
                return (
                  <tr key={d.slug} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '11px 12px', fontWeight: 800, color: idx < 3 ? 'var(--accent)' : 'var(--muted)' }} className="tabular">
                      #{idx + 1}
                    </td>
                    <td style={{ padding: '11px 12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                        <ProviderLogo slug={d.providerSlug} name={d.providerName} accentTheme={d.providerAccentTheme} size="sm" />
                        <div>
                          <div style={{ fontWeight: 750 }}>{d.providerName}</div>
                          <Link
                            href={`/deals/${d.slug}/`}
                            style={{ fontSize: 12.5, color: 'var(--ink-2)', textDecoration: 'none' }}
                          >
                            {d.title}
                          </Link>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '11px 12px' }}>
                      <div style={{ fontSize: 12 }}>{getRegionLabel(d.regionGroup, isEn)}</div>
                      <span className={`route-badge sm ${rt.tone}`}>{rt.label}</span>
                    </td>
                    <td style={{ padding: '11px 12px', fontSize: 12 }} className="tabular">
                      <div>{d.cpu} / {d.memory}</div>
                      <div style={{ color: 'var(--muted)' }}>{d.storage} · {d.traffic}</div>
                    </td>
                    <td style={{ padding: '11px 12px' }} className="tabular">
                      <div style={{ fontWeight: 800, color: 'var(--accent)' }}>
                        {formatPrice(d.price, d.currency)}
                        <span style={{ fontSize: 11, color: 'var(--muted)' }}>{formatCycle(d.billingCycle, isEn)}</span>
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>
                        ≈¥{Math.round(d.annualizedCny || d.annualPriceCny || getAnnualCny(d))}/年
                      </div>
                    </td>
                    <td style={{ padding: '11px 12px' }} className="tabular">
                      <div style={{ fontWeight: 750 }}>★ {(d.recommendScore || 4.5).toFixed(1)}</div>
                      {typeof (d.benchScore ?? d.probeScore) === 'number' && (
                        <div style={{ fontSize: 11.5, color: 'var(--accent)' }}>
                          探针 {Math.round((d.benchScore ?? d.probeScore)!)}分
                          {typeof d.threeIspAvgMs === 'number' ? ` · ${Math.round(d.threeIspAvgMs)}ms` : ''}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
