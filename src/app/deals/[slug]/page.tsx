import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Activity, Copy, ExternalLink, Layers, Star, Terminal } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProviderLogo } from '@/components/BrandMark';
import { ServiceIcons } from '@/components/ServiceIcons';
import { DealBentoCard } from '@/components/DealCard';
import { CopyInlineButton } from '@/components/CopyInlineButton';
import {
  deals,
  formatCycle,
  formatPrice,
  getBenchmarksForDeal,
  getCompactRouteBadge,
  getDealBySlug,
  getDealOutboundUrl,
  getDiscountPct,
  getRegionLabel,
  PAYMENT_LABELS,
  toCny,
} from '@/lib/data';

export function generateStaticParams() {
  return deals.map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const deal = getDealBySlug(slug);
  if (!deal) return { title: 'VPS 套餐详情 | XBuding VPS' };
  return {
    title: `${deal.providerName} ${deal.title} (${formatPrice(deal.price, deal.currency)}${formatCycle(deal.billingCycle)}) · 线路评测与测试IP | XBuding VPS`,
    description: deal.editorNote || `${deal.providerName} ${deal.location} ${deal.routeType} VPS 套餐配置与优惠码详情。`,
  };
}

export default async function DealDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const deal = getDealBySlug(slug);
  if (!deal) notFound();

  const route = getCompactRouteBadge(deal.routeType);
  const benchmarks = getBenchmarksForDeal(deal.slug);
  const outbound = getDealOutboundUrl(deal);
  const cny = Math.round(toCny(deal.price, deal.currency));
  const discount = getDiscountPct(deal.price, deal.originalPrice);

  const relatedDeals = deals
    .filter((d) => d.slug !== deal.slug && (d.providerSlug === deal.providerSlug || d.regionGroup === deal.regionGroup))
    .slice(0, 6);

  return (
    <div className="app-shell">
      <SiteHeader activeTab="vps" />
      <main
        id="main"
        className="app-main"
        tabIndex={-1}
        style={{ maxWidth: 1180, width: '100%', margin: '0 auto', padding: '24px 20px 56px' }}
      >
        <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 14 }}>
          <Link href="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>首页</Link>
          {' / '}
          <Link href={`/providers/${deal.providerSlug}/`} style={{ color: 'var(--muted)', textDecoration: 'none' }}>
            {deal.providerName}
          </Link>
          {' / '}
          <span style={{ color: 'var(--ink)' }}>{deal.slug}</span>
        </div>

        {/* Main Deal Hero */}
        <section className="vps-list-panel" style={{ padding: '22px 24px', marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <ProviderLogo slug={deal.providerSlug} name={deal.providerName} accentTheme={deal.providerAccentTheme} size="lg" />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <Link
                    href={`/providers/${deal.providerSlug}/`}
                    style={{ fontWeight: 800, fontSize: 16, color: 'var(--ink)', textDecoration: 'none' }}
                  >
                    {deal.providerName}
                  </Link>
                  <span className={`route-badge sm ${route.tone}`}>{route.label}</span>
                  <span className="bento-inline-score tabular">
                    <Star size={11} fill="currentColor" />
                    {deal.recommendScore.toFixed(1)}
                  </span>
                  {deal.isRecurringPrice && <span className="recurring-tag">续费同价</span>}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 3 }}>
                  {getRegionLabel(deal.regionGroup)} · {deal.location}
                </div>
              </div>
            </div>

            <div className="tabular" style={{ textAlign: 'right' }}>
              <div style={{ fontSize: 26, fontWeight: 900, color: 'var(--accent)', lineHeight: 1.1 }}>
                {formatPrice(deal.price, deal.currency)}
                <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--muted)' }}>{formatCycle(deal.billingCycle)}</span>
                {discount && <span className="bento-off-tag" style={{ marginLeft: 8 }}>-{discount}%</span>}
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
                折合人民币 ≈ ¥{cny} {deal.originalPrice ? `（原价 ${formatPrice(deal.originalPrice, deal.currency)}）` : ''}
              </div>
            </div>
          </div>

          <h1 style={{ fontSize: 21, fontWeight: 850, lineHeight: 1.4, margin: '16px 0 16px' }}>{deal.title}</h1>

          <div
            className="tabular"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
              gap: 10,
              marginBottom: 16,
            }}
          >
            {[
              ['处理器 CPU', deal.cpu],
              ['内存 RAM', deal.memory],
              ['存储硬盘', deal.storage],
              ['月流量', deal.traffic],
              ['端口峰值', deal.bandwidth],
              ['IPv4 / IP', deal.ipv4 || '1 IPv4'],
            ].map(([label, val]) => (
              <div
                key={label}
                style={{
                  padding: '10px 13px',
                  borderRadius: 10,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                }}
              >
                <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{label}</div>
                <div style={{ fontSize: 14, fontWeight: 750, marginTop: 3 }}>{val || '-'}</div>
              </div>
            ))}
          </div>

          <ServiceIcons support={deal.serviceSupport} />

          <div
            style={{
              marginTop: 18,
              paddingTop: 16,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              {deal.promoCode && (
                <CopyInlineButton text={deal.promoCode} label="优惠码" className="bento-ticket-code mono">
                  <span>优惠码：{deal.promoCode}</span>
                  <Copy size={12} />
                </CopyInlineButton>
              )}
              {(deal.providerPaymentMethods || []).map((pm) => (
                <span key={pm} className="route-badge sm tone-slate">
                  {PAYMENT_LABELS[pm]?.zh || pm}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <Link href={`/providers/${deal.providerSlug}/`} className="stayhere-pref-btn" style={{ height: 38 }}>
                查看商家口碑档案
              </Link>
              <a href={outbound} target="_blank" rel="noopener noreferrer" className="app-btn">
                <span>直达官网下单</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </section>

        {/* Variants Table */}
        {deal.variants && deal.variants.length > 0 && (
          <section className="vps-list-panel" style={{ padding: '20px 22px', marginBottom: 18 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Layers size={17} style={{ color: 'var(--accent)' }} />
              全部可选套餐规格 ({deal.variants.length} 档)
            </h2>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                    <th style={{ padding: '9px 11px' }}>方案</th>
                    <th style={{ padding: '9px 11px' }}>CPU / 内存 / 硬盘</th>
                    <th style={{ padding: '9px 11px' }}>流量 / 带宽</th>
                    <th style={{ padding: '9px 11px' }}>折后价格</th>
                    <th style={{ padding: '9px 11px' }} />
                  </tr>
                </thead>
                <tbody>
                  {deal.variants.map((v, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                      <td style={{ padding: '10px 11px', fontWeight: 700 }}>{v.name}</td>
                      <td style={{ padding: '10px 11px' }} className="tabular">
                        {[v.cpu, v.memory, v.storage].filter(Boolean).join(' / ') || '-'}
                      </td>
                      <td style={{ padding: '10px 11px' }} className="tabular">
                        {[v.traffic, v.bandwidth].filter(Boolean).join(' @ ') || '-'}
                      </td>
                      <td style={{ padding: '10px 11px', fontWeight: 800, color: 'var(--accent)' }} className="tabular">
                        {formatPrice(v.price, v.currency || deal.currency)}
                        {formatCycle(v.billingCycle || deal.billingCycle)}
                      </td>
                      <td style={{ padding: '10px 11px', textAlign: 'right' }}>
                        <a
                          href={v.affUrl || outbound}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="app-btn sm"
                        >
                          选购 <ExternalLink size={11} />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Editor Note & Network Info */}
        {(deal.editorNote || deal.networkInfo || deal.bonusGuide) && (
          <section className="vps-list-panel" style={{ padding: '20px 22px', marginBottom: 18 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12 }}>编辑简报：线路表现 · IP 场景 · 续费售后</h2>
            {deal.editorNote && (
              <p style={{ fontSize: 13.5, lineHeight: 1.75, color: 'var(--ink-2)', marginBottom: 10 }}>{deal.editorNote}</p>
            )}
            {deal.networkInfo && (
              <p style={{ fontSize: 13.5, lineHeight: 1.75, color: 'var(--ink-2)', marginBottom: 10 }}>
                <strong>网络说明：</strong>
                {deal.networkInfo}
              </p>
            )}
            {deal.bonusGuide && (
              <div style={{ marginTop: 12, padding: '12px 14px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                {typeof deal.bonusGuide === 'string' ? (
                  <p style={{ fontSize: 13.5, lineHeight: 1.75, color: 'var(--ink-2)', margin: 0 }}>
                    <strong>选购指南：</strong>
                    {deal.bonusGuide}
                  </p>
                ) : (
                  <>
                    <div style={{ fontSize: 14, fontWeight: 750, marginBottom: 8 }}>
                      {deal.bonusGuide.title || '选购与加赠指南'}
                    </div>
                    {deal.bonusGuide.steps && deal.bonusGuide.steps.length > 0 && (
                      <ol style={{ margin: 0, paddingLeft: 20, fontSize: 13, lineHeight: 1.7, color: 'var(--ink-2)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {deal.bonusGuide.steps.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    )}
                    {deal.bonusGuide.replyTemplate && (
                      <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <code className="mono" style={{ fontSize: 12, padding: '4px 8px', borderRadius: 6, background: 'var(--card)', border: '1px solid var(--border)' }}>
                          {deal.bonusGuide.replyTemplate}
                        </code>
                        <CopyInlineButton text={deal.bonusGuide.replyTemplate} label="回复模板" />
                      </div>
                    )}
                    {deal.bonusGuide.threadUrl && (
                      <div style={{ marginTop: 10 }}>
                        <a
                          href={deal.bonusGuide.threadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="stayhere-pref-btn"
                        >
                          <span>{deal.bonusGuide.threadLabel || '查看活动原帖'}</span>
                          <ExternalLink size={12} />
                        </a>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </section>
        )}

        {/* Benchmarks & Test IP */}
        {(benchmarks.length > 0 || deal.testIp || (deal.datacenterNodes && deal.datacenterNodes.length > 0)) && (
          <section className="vps-list-panel" style={{ padding: '20px 22px', marginBottom: 18 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Terminal size={17} style={{ color: 'var(--accent)' }} />
              机房测试 IP 与开机一键验机工具箱
            </h2>

            {deal.testIp && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 10,
                  padding: '11px 14px',
                  borderRadius: 10,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  marginBottom: 12,
                }}
              >
                <div>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>官方测试 IP：</span>
                  <code className="mono" style={{ fontWeight: 800, fontSize: 13.5 }}>{deal.testIp}</code>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <CopyInlineButton text={deal.testIp} label="测试 IP" />
                  <CopyInlineButton text={`ping -c 10 ${deal.testIp}`} label="Ping 命令">
                    <Copy size={12} />
                    <span>复制 Ping</span>
                  </CopyInlineButton>
                </div>
              </div>
            )}

            {benchmarks.length > 0 && (
              <div style={{ marginTop: 12 }}>
                <h3 style={{ fontSize: 14.5, fontWeight: 750, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Activity size={15} style={{ color: 'var(--accent)' }} />
                  三网探针实测 · 官方测试 IP 监控
                </h3>
                <div style={{ display: 'grid', gap: 10 }}>
                  {benchmarks.map((b, i) => (
                    <div
                      key={i}
                      className="tabular"
                      style={{
                        padding: '12px 14px',
                        borderRadius: 10,
                        background: 'var(--surface)',
                        border: '1px solid var(--border)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 12,
                        fontSize: 13,
                      }}
                    >
                      <div>
                        <strong>{b.nodeName}</strong>{' '}
                        <span className="mono" style={{ color: 'var(--muted)' }}>{b.targetIp}</span>
                        {b.verdictZh && <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 3 }}>{b.verdictZh}</div>}
                      </div>
                      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                        <span>电信: <strong>{b.ct?.avgMs ? `${Math.round(b.ct.avgMs)}ms` : '-'}</strong></span>
                        <span>联通: <strong>{b.cu?.avgMs ? `${Math.round(b.cu.avgMs)}ms` : '-'}</strong></span>
                        <span>移动: <strong>{b.cm?.avgMs ? `${Math.round(b.cm.avgMs)}ms` : '-'}</strong></span>
                        <span style={{ fontWeight: 800, color: 'var(--accent)' }}>综合 {b.score} 分</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Related Deals */}
        {relatedDeals.length > 0 && (
          <section>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>同商家 / 同地区热门套餐对比推荐</h2>
            <div className="vps-bento-grid">
              {relatedDeals.map((rd) => (
                <DealBentoCard key={rd.id} deal={rd} />
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
