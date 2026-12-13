import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, ExternalLink, HelpCircle } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProviderLogo } from '@/components/BrandMark';
import {
  bestGuides,
  formatCycle,
  formatPrice,
  getCompactRouteBadge,
  getDealBySlug,
  getDealOutboundUrl,
  getRegionLabel,
  toCny,
} from '@/lib/data';
import type { Deal } from '@/lib/types';

export function generateStaticParams() {
  return bestGuides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = bestGuides.find((g) => g.slug === slug);
  if (!guide) return { title: '选机专题 | XBuding VPS' };
  return {
    title: guide.title,
    description: guide.description,
  };
}

export default async function BestGuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = bestGuides.find((g) => g.slug === slug);
  if (!guide) notFound();

  const matchedDeals = guide.dealSlugs.map((s) => getDealBySlug(s)).filter(Boolean) as Deal[];
  const otherGuides = bestGuides.filter((g) => g.slug !== slug);

  return (
    <div className="app-shell">
      <SiteHeader activeTab="best" />
      <main
        id="main"
        className="app-main"
        tabIndex={-1}
        style={{ maxWidth: 1180, width: '100%', margin: '0 auto', padding: '26px 20px 56px' }}
      >
        <article>
          <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 12 }}>
            <Link href="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>首页</Link>
            {' / '}
            <Link href="/best/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>精选场景专题</Link>
            {' / '}
            <span style={{ color: 'var(--ink)' }}>{guide.slug}</span>
          </div>

          <h1 style={{ fontSize: 25, fontWeight: 850, lineHeight: 1.35, marginBottom: 10 }}>{guide.h1}</h1>
          <p style={{ fontSize: 14, color: 'var(--ink-2)', lineHeight: 1.7, marginBottom: 24 }}>
            {guide.intro || guide.description}
          </p>

          <section style={{ marginBottom: 28 }}>
            <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 12 }}>
              在售高性价比方案实时对比表（Top {matchedDeals.length}）
            </h2>
            <div className="vps-list-panel" style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                    <th style={{ padding: '11px 12px', minWidth: 220 }}>商家 / 套餐</th>
                    <th style={{ padding: '11px 12px', minWidth: 130 }}>地区 / 线路</th>
                    <th style={{ padding: '11px 12px', minWidth: 180 }}>规格 / 流量</th>
                    <th style={{ padding: '11px 12px', minWidth: 115 }}>折后价</th>
                    <th style={{ padding: '11px 12px', minWidth: 110 }}>操作</th>
                  </tr>
                </thead>
                <tbody>
                  {matchedDeals.map((d) => {
                    const rt = getCompactRouteBadge(d.routeType);
                    return (
                      <tr key={d.slug} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '12px', verticalAlign: 'top', maxWidth: 300 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                            <ProviderLogo slug={d.providerSlug} name={d.providerName} accentTheme={d.providerAccentTheme} size="xs" />
                            <Link href={`/providers/${d.providerSlug}/`} style={{ fontWeight: 750, color: 'var(--ink)', textDecoration: 'none' }}>
                              {d.providerName}
                            </Link>
                            <span className="tabular" style={{ fontSize: 11.5, color: 'var(--accent)', fontWeight: 700 }}>
                              ★ {d.recommendScore.toFixed(1)}
                            </span>
                          </div>
                          <Link href={`/deals/${d.slug}/`} style={{ fontSize: 12.5, color: 'var(--ink-2)', textDecoration: 'none', lineHeight: 1.45, display: 'block' }}>
                            {d.title}
                          </Link>
                        </td>
                        <td style={{ padding: '12px', verticalAlign: 'top' }}>
                          <div style={{ fontSize: 12.5, fontWeight: 650 }}>{getRegionLabel(d.regionGroup)}</div>
                          <span className={`route-badge sm ${rt.tone}`} style={{ marginTop: 4 }}>{rt.label}</span>
                        </td>
                        <td style={{ padding: '12px', verticalAlign: 'top', fontSize: 12.5 }} className="tabular">
                          <div><strong>{d.cpu}</strong> · {d.memory} · {d.storage}</div>
                          <div style={{ color: 'var(--muted)', marginTop: 3 }}>{d.traffic} @ {d.bandwidth}</div>
                        </td>
                        <td style={{ padding: '12px', verticalAlign: 'top' }} className="tabular">
                          <div style={{ fontWeight: 800, color: 'var(--accent)', fontSize: 14 }}>
                            {formatPrice(d.price, d.currency)}
                            <span style={{ fontSize: 11, color: 'var(--muted)' }}>{formatCycle(d.billingCycle)}</span>
                          </div>
                          <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>≈¥{Math.round(toCny(d.price, d.currency))}</div>
                        </td>
                        <td style={{ padding: '12px', verticalAlign: 'top' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            <Link href={`/deals/${d.slug}/`} className="stayhere-pref-btn" style={{ justifyContent: 'center' }}>
                              看详情
                            </Link>
                            <a
                              href={getDealOutboundUrl(d)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="app-btn sm"
                              style={{ justifyContent: 'center' }}
                            >
                              官网 <ExternalLink size={11} />
                            </a>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {guide.pitfalls.length > 0 && (
            <section className="vps-list-panel" style={{ padding: '18px 20px', marginBottom: 24 }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
                <AlertTriangle size={17} style={{ color: '#d97706' }} />
                下单前必看避坑清单
              </h2>
              <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 8, fontSize: 13.5, lineHeight: 1.65, color: 'var(--ink-2)' }}>
                {guide.pitfalls.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </section>
          )}

          {guide.faqs.length > 0 && (
            <section style={{ marginBottom: 28 }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
                <HelpCircle size={17} style={{ color: 'var(--accent)' }} />
                常见问答（FAQ）
              </h2>
              <div style={{ display: 'grid', gap: 12 }}>
                {guide.faqs.map((faq, i) => (
                  <div key={i} className="vps-list-panel" style={{ padding: '15px 18px' }}>
                    <h3 style={{ fontSize: 14.5, fontWeight: 750, margin: '0 0 6px' }}>{faq.q}</h3>
                    <p style={{ fontSize: 13.5, color: 'var(--ink-2)', lineHeight: 1.65, margin: 0 }}>{faq.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12 }}>更多精选选机专题</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {otherGuides.map((og) => (
                <Link
                  key={og.slug}
                  href={`/best/${og.slug}/`}
                  className="vps-list-panel"
                  style={{ padding: '14px 16px', textDecoration: 'none', color: 'var(--ink)', display: 'block' }}
                >
                  <div style={{ fontWeight: 750, fontSize: 14, marginBottom: 4 }}>{og.h1}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{og.dealSlugs.length} 款实时现货对比 →</div>
                </Link>
              ))}
            </div>
          </section>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
