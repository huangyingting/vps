import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-sc';
import '@/styles/tokens.css';
import '@/styles/catalog.css';
import '@/styles/lite.css';
import { AppProvider } from '@/components/AppContext';
import { GlobalOverlays } from '@/components/GlobalOverlays';
import { withBasePath } from '@/lib/data';

export const metadata: Metadata = {
  title: 'VPSRadar · 全球高性价比海外 VPS 精选与三网探针实测雷达 (373+ 套餐)',
  description:
    'VPSRadar 汇聚全球高性价比海外 VPS、每日稀缺真家宽补货、CN2 GIA / AS9929 / CMIN2 优质回国线路、精选专线机场/VPN、全平台代理客户端与独立三网探针实测榜。',
  icons: {
    icon: withBasePath('/favicon.svg'),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" data-theme="light" suppressHydrationWarning>
      <body>
        <AppProvider>
          {children}
          <GlobalOverlays />
        </AppProvider>
      </body>
    </html>
  );
}
