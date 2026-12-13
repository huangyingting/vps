import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { bestGuides } from '@/lib/data';

export const metadata: Metadata = {
  title: '2026 海外 VPS 场景选机专题与实测对比合集 (6 大精选榜单) | XBuding VPS',
  description:
    '按真实使用场景整理 2026 年最值得买的海外 VPS 对比专题：涵盖 CN2 GIA / 9929 / CMIN2 三网精品线、美国真家宽双 ISP、百元便宜年付、香港/日本低延迟与 AI 专用 VPS。',
};

const SHORT_TITLES: Record<string, string> = {
  'cn2-gia': 'CN2 GIA / 9929 / CMIN2 精品线',
  'us-residential-ip': '美国双 ISP / 真家宽住宅 IP',
  'cheap-yearly-vps': '便宜年付传家宝（$10–$30/年）',
  'hk-vps': '香港 VPS 推荐（低延迟 / 移动神机）',
  'jp-vps': '日本 VPS 推荐（东京 / 大阪）',
  'ai-vps': 'AI / Agent / n8n 专用 VPS',
};

export default function BestIndexPage() {
  return (
    <div className="app-shell">
      <SiteHeader activeTab="best" />
      <main
        id="main"
        className="app-main"
        tabIndex={-1}
        style={{ maxWidth: 1120, width: '100%', margin: '0 auto', padding: '28px 20px 56px' }}
      >
        <div style={{ marginBottom: 24 }}>
          <span className="route-badge tone-pine" style={{ marginBottom: 10 }}>
            <BookOpen size={12} style={{ marginRight: 5 }} /> 2026 精选场景专题
          </span>
          <h1 style={{ fontSize: 26, fontWeight: 850, margin: '8px 0 8px' }}>
            海外 VPS 场景选机专题与实测对比合集
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', maxWidth: 740, lineHeight: 1.65 }}>
            按真实需求拆解 6 大主流购机场景，每篇专题均包含 Top 18 在售现货实时参数对比表、避坑清单与高频问答。
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: 16 }}>
          {bestGuides.map((g) => (
            <Link
              key={g.slug}
              href={`/best/${g.slug}/`}
              className="vps-list-panel"
              style={{
                padding: '20px 20px',
                textDecoration: 'none',
                color: 'var(--ink)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="route-badge sm tone-ocean">{g.dealSlugs.length} 款现货对比</span>
                <ArrowRight size={15} style={{ color: 'var(--accent)' }} />
              </div>
              <h2 style={{ fontSize: 17, fontWeight: 800, margin: 0 }}>{SHORT_TITLES[g.slug] || g.h1}</h2>
              <p style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.6, margin: 0 }}>{g.description}</p>
            </Link>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
