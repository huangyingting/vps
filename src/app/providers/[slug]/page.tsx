import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AlertTriangle, CheckCircle2, ExternalLink, MessageSquare, Shield, ThumbsDown, ThumbsUp } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { ProviderLogo } from '@/components/BrandMark';
import { DealBentoCard } from '@/components/DealCard';
import {
  getDealsByProvider,
  getProviderBySlug,
  getProviderOutboundUrl,
  PAYMENT_LABELS,
  providerProfiles,
  providers,
  RISK_BADGE_LABELS,
  VENDOR_TYPE_LABELS,
} from '@/lib/data';

export function generateStaticParams() {
  return providers.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const prov = getProviderBySlug(slug);
  if (!prov) return { title: '商家档案 | XBuding VPS' };
  const provDeals = getDealsByProvider(slug);
  const profile = providerProfiles[slug];
  return {
    title: `${prov.name} 怎么样？商家背景、社区口碑与套餐评测 (${provDeals.length}款套餐) | XBuding VPS`,
    description: profile?.tagline || `${prov.name} 海外 VPS 服务商背景、支付方式、优惠套餐与社区口碑评测。`,
  };
}

export default async function ProviderDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const provider = getProviderBySlug(slug);
  if (!provider) notFound();

  const profile = providerProfiles[slug];
  const provDeals = getDealsByProvider(slug);
  const risk = RISK_BADGE_LABELS[profile?.riskLevel || 'tier_b'] || RISK_BADGE_LABELS.tier_b;
  const vendorType = VENDOR_TYPE_LABELS[profile?.vendorType || ''];

  const peers = providers
    .filter((p) => p.slug !== slug && providerProfiles[p.slug]?.vendorType === profile?.vendorType)
    .slice(0, 6);

  return (
    <div className="app-shell">
      <SiteHeader activeTab="providers" />
      <main
        id="main"
        className="app-main"
        tabIndex={-1}
        style={{ maxWidth: 1180, width: '100%', margin: '0 auto', padding: '24px 20px 56px' }}
      >
        <div style={{ fontSize: 12.5, color: 'var(--muted)', marginBottom: 14 }}>
          <Link href="/" style={{ color: 'var(--muted)', textDecoration: 'none' }}>首页</Link>
          {' / '}
          <Link href="/?tab=providers" style={{ color: 'var(--muted)', textDecoration: 'none' }}>商家目录</Link>
          {' / '}
          <span style={{ color: 'var(--ink)' }}>{provider.name}</span>
        </div>

        {/* Provider Header Card */}
        <section className="vps-list-panel" style={{ padding: '22px 24px', marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <ProviderLogo slug={provider.slug} name={provider.name} accentTheme={provider.accentTheme} size="lg" />
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <h1 style={{ fontSize: 22, fontWeight: 850, margin: 0 }}>{provider.name} 商家档案与社区口碑</h1>
                  <span
                    className={`route-badge sm ${profile?.riskLevel === 'caution' ? 'tone-rose' : profile?.riskLevel === 'tier_s' ? 'tone-pine' : 'tone-ocean'}`}
                  >
                    {risk.zh}
                  </span>
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  {profile?.foundedYear && <span>创立于 {profile.foundedYear} 年</span>}
                  {profile?.headquarters && <span>· {profile.headquarters}</span>}
                  {vendorType && <span>· {vendorType.zh}</span>}
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {profile?.reputationScore && (
                <div
                  className="tabular"
                  style={{
                    padding: '8px 14px',
                    borderRadius: 10,
                    background: 'var(--accent-tint)',
                    border: '1px solid var(--positive-border)',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: 11, color: 'var(--muted)' }}>口碑评分</div>
                  <div style={{ fontSize: 18, fontWeight: 850, color: 'var(--accent)' }}>
                    {profile.reputationScore.toFixed(1)} / 5.0
                  </div>
                </div>
              )}
              <a
                href={getProviderOutboundUrl(provider)}
                target="_blank"
                rel="noopener noreferrer"
                className="app-btn"
              >
                <span>访问 {provider.name} 官网</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          {profile?.tagline && (
            <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink-2)', marginTop: 14, marginBottom: 10 }}>
              {profile.tagline}
            </p>
          )}

          {provider.paymentMethods?.length > 0 && (
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>支付方式：</span>
              {provider.paymentMethods.map((pm) => (
                <span key={pm} className="route-badge sm tone-slate">
                  {PAYMENT_LABELS[pm]?.zh || pm}
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Background & Policy */}
        {profile && (
          <section className="vps-list-panel" style={{ padding: '20px 22px', marginBottom: 18 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
              <Shield size={17} style={{ color: 'var(--accent)' }} />
              一、商家背景起底、机房架构与售后政策
            </h2>
            {profile.background && (
              <p style={{ fontSize: 13.5, lineHeight: 1.75, color: 'var(--ink-2)', marginBottom: 14 }}>
                {profile.background}
              </p>
            )}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12 }}>
              {profile.asnOrInfra && (
                <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 4 }}>ASN / 机房基础设施</div>
                  <div style={{ fontSize: 13, lineHeight: 1.55 }}>{profile.asnOrInfra}</div>
                </div>
              )}
              {profile.refundPolicy && (
                <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 4 }}>退款与换 IP 政策</div>
                  <div style={{ fontSize: 13, lineHeight: 1.55 }}>{profile.refundPolicy}</div>
                </div>
              )}
              {profile.supportStyle && (
                <div style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 4 }}>工单与售后响应</div>
                  <div style={{ fontSize: 13, lineHeight: 1.55 }}>{profile.supportStyle}</div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Black History / Caution */}
        {profile?.blackHistory && profile.blackHistory.length > 0 && (
          <section className="vps-list-panel" style={{ padding: '18px 22px', marginBottom: 18 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 7 }}>
              <AlertTriangle size={17} style={{ color: '#d97706' }} />
              二、历史运营记录与买前注意事项
            </h2>
            <ul style={{ margin: 0, paddingLeft: 20, display: 'flex', flexDirection: 'column', gap: 7, fontSize: 13.5, lineHeight: 1.65, color: 'var(--ink-2)' }}>
              {profile.blackHistory.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Pros / Cons & Community Quotes */}
        {profile && (profile.pros?.length || profile.cons?.length || profile.communityQuotes?.length) && (
          <section className="vps-list-panel" style={{ padding: '20px 22px', marginBottom: 20 }}>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 14 }}>
              三、优缺点硬核拆解与社区玩家真实反馈
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 14, marginBottom: 16 }}>
              {profile.pros && profile.pros.length > 0 && (
                <div style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--positive-bg)', border: '1px solid var(--positive-border)' }}>
                  <div style={{ fontWeight: 750, fontSize: 13.5, color: 'var(--positive-ink)', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <ThumbsUp size={14} /> 核心优势
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.65, color: 'var(--ink-2)' }}>
                    {profile.pros.map((p, i) => <li key={i}>{p}</li>)}
                  </ul>
                </div>
              )}
              {profile.cons && profile.cons.length > 0 && (
                <div style={{ padding: '14px 16px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                  <div style={{ fontWeight: 750, fontSize: 13.5, color: '#dc2626', display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <ThumbsDown size={14} /> 缺点与局限
                  </div>
                  <ul style={{ margin: 0, paddingLeft: 18, fontSize: 13, lineHeight: 1.65, color: 'var(--ink-2)' }}>
                    {profile.cons.map((c, i) => <li key={i}>{c}</li>)}
                  </ul>
                </div>
              )}
            </div>

            {(profile.bestFor || profile.avoidIf) && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 12, marginBottom: 16, fontSize: 13 }}>
                {profile.bestFor && (
                  <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                    <CheckCircle2 size={15} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 2 }} />
                    <div><strong>适合人群：</strong>{profile.bestFor}</div>
                  </div>
                )}
                {profile.avoidIf && (
                  <div style={{ display: 'flex', gap: 7, alignItems: 'flex-start' }}>
                    <AlertTriangle size={15} style={{ color: '#d97706', flexShrink: 0, marginTop: 2 }} />
                    <div><strong>劝退场景：</strong>{profile.avoidIf}</div>
                  </div>
                )}
              </div>
            )}

            {profile.communityQuotes && profile.communityQuotes.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 10 }}>
                {profile.communityQuotes.map((q, i) => (
                  <div key={i} style={{ padding: '12px 14px', borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <MessageSquare size={12} />
                      <strong>{q.source}</strong> · <span>{q.authorTag}</span>
                    </div>
                    <p style={{ fontSize: 12.5, lineHeight: 1.6, margin: 0, color: 'var(--ink-2)' }}>&ldquo;{q.comment}&rdquo;</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Deals by this Provider */}
        <section style={{ marginBottom: 28 }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, marginBottom: 14 }}>
            四、{provider.name} 旗下收录特惠与常驻套餐 ({provDeals.length} 款)
          </h2>
          {provDeals.length > 0 ? (
            <div className="vps-bento-grid">
              {provDeals.map((d) => (
                <DealBentoCard key={d.id} deal={d} />
              ))}
            </div>
          ) : (
            <div className="vps-list-panel" style={{ padding: 24, color: 'var(--muted)' }}>
              暂无在售收录套餐，建议关注商家官网最新促销。
            </div>
          )}
        </section>

        {/* Peer Providers */}
        {peers.length > 0 && (
          <section>
            <h2 style={{ fontSize: 17, fontWeight: 800, marginBottom: 12 }}>
              同属「{vendorType?.zh || '同阵营'}」商家横向对比
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
              {peers.map((peer) => (
                <Link
                  key={peer.slug}
                  href={`/providers/${peer.slug}/`}
                  className="vps-list-panel"
                  style={{
                    padding: '12px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    textDecoration: 'none',
                    color: 'var(--ink)',
                  }}
                >
                  <ProviderLogo slug={peer.slug} name={peer.name} accentTheme={peer.accentTheme} size="sm" />
                  <div>
                    <div style={{ fontWeight: 750, fontSize: 13.5 }}>{peer.name}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                      ★ {(providerProfiles[peer.slug]?.reputationScore || 4.3).toFixed(1)} · {getDealsByProvider(peer.slug).length} 款套餐
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
