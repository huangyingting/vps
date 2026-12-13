import type { Metadata } from 'next';
import Link from 'next/link';
import { Activity, BookOpen, Compass, Home, Server, Trophy, Wind } from 'lucide-react';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: '404 · 页面未找到 | VPSRadar',
  description: '您访问的 VPS 套餐、商家或专题页面不存在或已下架，请返回 VPSRadar 首页继续浏览。',
};

export default function NotFoundPage() {
  return (
    <div className="app-shell">
      <SiteHeader activeTab="vps" />
      <main
        id="main"
        className="app-main"
        tabIndex={-1}
        style={{
          maxWidth: 780,
          width: '100%',
          margin: '0 auto',
          padding: '56px 20px 72px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <section
          className="vps-list-panel"
          style={{
            width: '100%',
            padding: '40px 28px',
            textAlign: 'center',
          }}
        >
          <div
            className="tabular"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 14px',
              borderRadius: 999,
              background: 'var(--accent-tint)',
              border: '1px solid var(--positive-border)',
              color: 'var(--accent)',
              fontWeight: 800,
              fontSize: 13,
              marginBottom: 16,
            }}
          >
            <Compass size={15} />
            <span>HTTP 404 · NOT FOUND</span>
          </div>

          <h1 style={{ fontSize: 28, fontWeight: 850, margin: '0 0 10px' }}>
            信号丢失 · 未找到该页面
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', lineHeight: 1.7, maxWidth: 520, margin: '0 auto 24px' }}>
            您访问的链接可能已过期、拼写有误，或对应特惠套餐已下架。您可以从下方快捷入口继续探索 VPSRadar 收录的 373+ 款精选方案与实测榜单。
          </p>

          <div style={{ display: 'flex', justifyContent: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 24 }}>
            <Link href="/" className="app-btn">
              <Home size={14} />
              <span>返回 VPSRadar 首页</span>
            </Link>
            <Link href="/?tab=vps" className="stayhere-pref-btn" style={{ height: 38 }}>
              <Server size={14} />
              <span>浏览全部 VPS 套餐</span>
            </Link>
          </div>

          <div
            style={{
              paddingTop: 20,
              borderTop: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'center',
              gap: 8,
              flexWrap: 'wrap',
            }}
          >
            <Link href="/?tab=airports" className="stayhere-pref-btn">
              <Wind size={13} />
              <span>精选机场 / VPN</span>
            </Link>
            <Link href="/benchmarks/" className="stayhere-pref-btn">
              <Activity size={13} />
              <span>三网探针实测榜</span>
            </Link>
            <Link href="/rankings/" className="stayhere-pref-btn">
              <Trophy size={13} />
              <span>商家与套餐排行</span>
            </Link>
            <Link href="/best/" className="stayhere-pref-btn">
              <BookOpen size={13} />
              <span>场景选机专题</span>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
