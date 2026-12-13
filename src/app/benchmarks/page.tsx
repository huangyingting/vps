import type { Metadata } from 'next';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { BenchmarksClient } from '@/components/BenchmarksClient';

export const metadata: Metadata = {
  title: '热门 VPS 独立探针网络实测榜 (110+ 节点延迟 / 丢包 / IP 风险) | XBuding VPS',
  description:
    '基于商家官方测试 IP 的实时探针监控榜单：公开展示美西、香港、日本、欧洲等热门 VPS 的实时 TCP 延迟、抖动、丢包率、ASN 归属与 IP 欺诈风险评分。',
};

export default function BenchmarksPage() {
  return (
    <div className="app-shell">
      <SiteHeader activeTab="benchmarks" />
      <main id="main" className="app-main" tabIndex={-1}>
        <BenchmarksClient />
      </main>
      <SiteFooter />
    </div>
  );
}
