import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { RankingsClient } from '@/components/RankingsClient';

export const metadata: Metadata = {
  title: '2026 海外 VPS 厂家与套餐实测排行榜 · 三网延迟 / 性价比 / 原生 IP 榜 — XBuding VPS',
  description:
    '基于 373+ 款在售套餐与 110+ 个机房电信/联通/移动三网真实探针动态生成的海外 VPS 厂家口碑榜、三网低延迟榜、百元性价比榜与重度避坑榜。',
};

export default function RankingsPage() {
  return (
    <div className="app-shell">
      <SiteHeader activeTab="rankings" />
      <main id="main" className="app-main" tabIndex={-1}>
        <RankingsClient />
      </main>
      <SiteFooter />
    </div>
  );
}
