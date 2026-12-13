import dealsRaw from '@/data/deals.json';
import providersRaw from '@/data/providers.json';
import providerProfilesRaw from '@/data/provider-profiles.json';
import airportsRaw from '@/data/airports.json';
import clientsRaw from '@/data/clients.json';
import rebatesRaw from '@/data/rebates.json';
import benchmarksRaw from '@/data/benchmarks.json';
import rankingsRaw from '@/data/rankings.json';
import bestGuidesRaw from '@/data/best-guides.json';
import siteConfigRaw from '@/data/site-config.json';
import providerLogosRaw from '@/data/provider-logos.json';
import vpnLogosRaw from '@/data/vpn-logos.json';
import type {
  Airport,
  BenchmarkItem,
  BestGuide,
  ClientApp,
  Deal,
  LogoMeta,
  Provider,
  ProviderProfile,
  RankingDeal,
  RankingProvider,
  RebateItem,
} from './types';

export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export function withBasePath(path?: string | null): string {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('//')) {
    return path;
  }
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (BASE_PATH && normalized.startsWith(`${BASE_PATH}/`)) {
    return normalized;
  }
  return `${BASE_PATH}${normalized}`;
}

export const deals: Deal[] = dealsRaw as unknown as Deal[];
export const providers: Provider[] = providersRaw as unknown as Provider[];
export const providerProfiles: Record<string, ProviderProfile> =
  providerProfilesRaw as unknown as Record<string, ProviderProfile>;
export const airports: Airport[] = airportsRaw as unknown as Airport[];
export const clients: ClientApp[] = clientsRaw as unknown as ClientApp[];
export const rebatesPayload = rebatesRaw as unknown as {
  items: RebateItem[];
  total: number;
  updatedAt?: string;
  syncedAt?: string;
  source?: string;
};
export const benchmarksData = benchmarksRaw as unknown as {
  board: BenchmarkItem[];
  lastRun: {
    ranAt?: string;
    durationMs?: number;
    probedTargets?: number;
    reachableCount?: number;
    unreachableCount?: number;
  };
  navCounts: {
    today: number;
    deals: number;
    airports: number;
    clients: number;
    benchmarks: number;
    rebates: number;
  };
};
export const rankingsData = rankingsRaw as unknown as {
  generatedAt: string;
  summary: {
    totalProviders: number;
    probedProviders: number;
    totalInStockDeals: number;
    probedDeals: number;
  };
  providers: RankingProvider[];
  deals: RankingDeal[];
};
export const bestGuides: BestGuide[] = bestGuidesRaw as unknown as BestGuide[];
export const siteConfig = siteConfigRaw as unknown as {
  settings: {
    siteName: string;
    siteSubtitle: string;
    introTitle: string;
    introBadge: string;
    introDescription: string;
    noticeBanner: string;
    defaultTab: string;
    usdToCnyRate: number;
    eurToCnyRate: number;
    hkdToCnyRate: number;
    affDisclosure: string;
    siteLaunchDate: string;
  };
  siteStats: {
    daysOnline: number;
    totalVisits: number;
    todayVisits: number;
    totalUniqueVisitors: number;
    todayUniqueVisitors: number;
    liveVisitors: number;
  };
  telegramPortal: {
    enabled: boolean;
    groupUrl: string;
    botUrl: string;
    pushMode: string;
    minPerformanceScore: number;
  };
  navCounts: {
    today: number;
    deals: number;
    airports: number;
    clients: number;
    benchmarks: number;
    rebates: number;
  };
  clientsCount: number;
  benchmarksCount: number;
};

export const providerLogos: Record<string, LogoMeta> =
  providerLogosRaw as unknown as Record<string, LogoMeta>;
export const vpnLogos: Record<string, LogoMeta> =
  vpnLogosRaw as unknown as Record<string, LogoMeta>;

const dealsBySlug = new Map<string, Deal>(deals.map((d) => [d.slug, d]));
const providersBySlug = new Map<string, Provider>(providers.map((p) => [p.slug, p]));
const benchmarksByDealSlug = new Map<string, BenchmarkItem[]>();
for (const b of benchmarksData.board) {
  const list = benchmarksByDealSlug.get(b.dealSlug) || [];
  list.push(b);
  benchmarksByDealSlug.set(b.dealSlug, list);
}

export function getDealBySlug(slug: string): Deal | undefined {
  return dealsBySlug.get(slug);
}

export function getProviderBySlug(slug: string): Provider | undefined {
  return providersBySlug.get(slug);
}

export function getBenchmarksForDeal(dealSlug: string): BenchmarkItem[] {
  return benchmarksByDealSlug.get(dealSlug) || [];
}

export function getDealsByProvider(providerSlug: string): Deal[] {
  return deals.filter((d) => d.providerSlug === providerSlug);
}

export function getDealOutboundUrl(deal: Pick<Deal, 'affUrl' | 'providerAffUrl' | 'providerWebsiteUrl' | 'providerSlug'>): string {
  const prov = providersBySlug.get(deal.providerSlug);
  const url =
    deal.affUrl ||
    deal.providerAffUrl ||
    deal.providerWebsiteUrl ||
    prov?.affUrl ||
    prov?.websiteUrl ||
    '';
  return url || 'https://huangyingting.github.io/vps/';
}

export function getProviderOutboundUrl(provider: Pick<Provider, 'affUrl' | 'websiteUrl'>): string {
  return provider.affUrl || provider.websiteUrl || 'https://huangyingting.github.io/vps/';
}

export const REGION_LABELS: Record<string, { zh: string; en: string; macro: 'us' | 'apac' | 'eu' | 'other' }> = {
  us_west: { zh: '美西', en: 'US West', macro: 'us' },
  us_east: { zh: '美东/中部', en: 'US East/Central', macro: 'us' },
  hk: { zh: '香港', en: 'Hong Kong', macro: 'apac' },
  jp: { zh: '日本', en: 'Japan', macro: 'apac' },
  sg: { zh: '新加坡', en: 'Singapore', macro: 'apac' },
  tw: { zh: '台湾', en: 'Taiwan', macro: 'apac' },
  kr: { zh: '韩国', en: 'South Korea', macro: 'apac' },
  de: { zh: '德国', en: 'Germany', macro: 'eu' },
  nl: { zh: '荷兰', en: 'Netherlands', macro: 'eu' },
  uk: { zh: '英国', en: 'United Kingdom', macro: 'eu' },
  eu: { zh: '欧洲', en: 'Europe', macro: 'eu' },
  md: { zh: '欧洲离岸', en: 'EU Offshore', macro: 'eu' },
  ca: { zh: '加拿大', en: 'Canada', macro: 'us' },
  other: { zh: '全球多区', en: 'Multi-Region', macro: 'other' },
};

export function getRegionLabel(regionGroup: string, isEn = false): string {
  const entry = REGION_LABELS[regionGroup];
  if (!entry) return regionGroup || (isEn ? 'Global' : '全球');
  return isEn ? entry.en : entry.zh;
}

export const CURRENCY_SYMBOLS: Record<string, string> = {
  USD: '$',
  CNY: '¥',
  EUR: '€',
  GBP: '£',
  HKD: 'HK$',
  CAD: 'CA$',
  JPY: '¥',
};

export function toCny(price: number, currency = 'USD'): number {
  const { usdToCnyRate = 7.24, eurToCnyRate = 7.68, hkdToCnyRate = 0.93 } = siteConfig.settings;
  const cur = (currency || 'USD').toUpperCase();
  if (cur === 'CNY') return price;
  if (cur === 'EUR') return price * eurToCnyRate;
  if (cur === 'GBP') return price * 9.15;
  if (cur === 'HKD') return price * hkdToCnyRate;
  if (cur === 'CAD') return price * 5.25;
  if (cur === 'JPY') return price * 0.048;
  return price * usdToCnyRate;
}

export function toUsd(price: number, currency = 'USD'): number {
  const { usdToCnyRate = 7.24 } = siteConfig.settings;
  if ((currency || 'USD').toUpperCase() === 'USD') return price;
  return toCny(price, currency) / usdToCnyRate;
}

export function annualMultiplier(billingCycle: string): number {
  switch ((billingCycle || 'yearly').toLowerCase()) {
    case 'monthly':
      return 12;
    case 'quarterly':
      return 4;
    case 'semiannually':
      return 2;
    case 'biennially':
      return 0.5;
    case 'triennially':
      return 1 / 3;
    default:
      return 1;
  }
}

export function getAnnualUsd(deal: Pick<Deal, 'price' | 'currency' | 'billingCycle'>): number {
  return toUsd(deal.price, deal.currency) * annualMultiplier(deal.billingCycle);
}

export function getAnnualCny(deal: Pick<Deal, 'price' | 'currency' | 'billingCycle'>): number {
  return toCny(deal.price, deal.currency) * annualMultiplier(deal.billingCycle);
}

export function formatCycle(billingCycle: string, isEn = false): string {
  const c = (billingCycle || 'yearly').toLowerCase();
  const mapZh: Record<string, string> = {
    monthly: '/月',
    quarterly: '/季',
    semiannually: '/半年',
    yearly: '/年',
    biennially: '/2年',
    triennially: '/3年',
    payg: '按量',
  };
  const mapEn: Record<string, string> = {
    monthly: '/mo',
    quarterly: '/qtr',
    semiannually: '/6mo',
    yearly: '/yr',
    biennially: '/2yr',
    triennially: '/3yr',
    payg: 'PAYG',
  };
  return (isEn ? mapEn[c] : mapZh[c]) || (isEn ? '/yr' : '/年');
}

export function formatPrice(price: number, currency = 'USD'): string {
  const sym = CURRENCY_SYMBOLS[(currency || 'USD').toUpperCase()] || '$';
  const rounded = Number.isInteger(price) ? String(price) : price.toFixed(2).replace(/\.?0+$/, '');
  return `${sym}${rounded}`;
}

export function getDiscountPct(price: number, originalPrice?: number | null): number | null {
  if (!originalPrice || originalPrice <= price) return null;
  const pct = Math.round(((originalPrice - price) / originalPrice) * 100);
  return pct >= 5 && pct <= 95 ? pct : null;
}

export function formatCompactNumber(n: number): string {
  if (n >= 100000) return `${(n / 1000).toFixed(1)}k`;
  if (n >= 1000) return `${(n / 1000).toFixed(2)}k`;
  return String(n);
}

export function getCompactRouteBadge(routeType: string): { label: string; tone: string } {
  const rt = (routeType || '').toLowerCase();
  if (rt.includes('cn2 gia') || rt.includes('gia')) return { label: 'CN2 GIA', tone: 'tone-pine' };
  if (rt.includes('9929')) return { label: 'AS9929', tone: 'tone-ocean' };
  if (rt.includes('cmin2')) return { label: 'CMIN2', tone: 'tone-ocean' };
  if (rt.includes('cmi')) return { label: '移动 CMI', tone: 'tone-ocean' };
  if (rt.includes('4837')) return { label: 'AS4837', tone: 'tone-slate' };
  if (rt.includes('双isp') || rt.includes('双 isp') || rt.includes('家宽') || rt.includes('住宅')) {
    return { label: '双ISP/家宽', tone: 'tone-amber' };
  }
  if (rt.includes('软银') || rt.includes('softbank')) return { label: '日本软银', tone: 'tone-indigo' };
  if (rt.includes('iij')) return { label: '日本 IIJ', tone: 'tone-indigo' };
  if (rt.includes('cn2')) return { label: 'CN2 GT', tone: 'tone-pine' };
  if (rt.includes('dmca') || rt.includes('抗投诉')) return { label: '抗投诉', tone: 'tone-rose' };
  if (rt.includes('高防') || rt.includes('ddos')) return { label: '高防 BGP', tone: 'tone-amber' };
  if (rt.includes('独服') || rt.includes('物理')) return { label: '独立服务器', tone: 'tone-slate' };
  return { label: routeType ? routeType.slice(0, 12) : '国际 BGP', tone: 'tone-slate' };
}

export function getShortCpuMem(cpu: string, memory: string): string {
  const cMatch = (cpu || '').match(/(\d+(?:[.~-]\d+)?)/);
  const mMatch = (memory || '').match(/(\d+(?:[.~-]\d+)?\s*(?:G|GB|M|MB|T|TB))/i);
  const cStr = cMatch ? `${cMatch[1]}C` : (cpu || '-').slice(0, 8);
  const mStr = mMatch ? mMatch[1].replace(/\s+/g, '').replace(/GB/i, 'G').replace(/MB/i, 'M') : (memory || '-').slice(0, 8);
  return `${cStr} / ${mStr}`;
}

export function getDealHaystack(d: Deal): string {
  return [
    d.title,
    d.providerName,
    d.providerSlug,
    d.location,
    d.routeType,
    d.cpu,
    d.memory,
    d.storage,
    d.traffic,
    d.bandwidth,
    d.promoCode,
    d.campaignTag,
    d.editorNote,
    d.networkInfo,
    ...(d.providerTags || []),
    ...(d.providerPaymentMethods || []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

export function matchesRouteFilter(d: Deal, routeFilter: string): boolean {
  if (!routeFilter || routeFilter === 'all') return true;
  const hay = `${d.routeType} ${d.location} ${d.title} ${d.networkInfo || ''}`.toLowerCase();
  switch (routeFilter) {
    case 'cn2_gia':
      return hay.includes('cn2 gia') || hay.includes('gia');
    case 'as9929':
      return hay.includes('9929') || hay.includes('4837');
    case 'cmi':
      return hay.includes('cmin2') || hay.includes('cmi');
    case 'jp_opt':
      return hay.includes('软银') || hay.includes('softbank') || hay.includes('iij');
    case 'isp':
      return hay.includes('双isp') || hay.includes('双 isp') || hay.includes('家宽') || hay.includes('住宅') || hay.includes('原生');
    case 'bgp':
      return hay.includes('bgp') || hay.includes('国际');
    case 'dmca':
      return hay.includes('dmca') || hay.includes('抗投诉') || hay.includes('离岸');
    default:
      return true;
  }
}

export function matchesUseCase(d: Deal, useCase: string): boolean {
  if (!useCase || useCase === 'all') return true;
  const hay = getDealHaystack(d);
  const annualCny = getAnnualCny(d);
  switch (useCase) {
    case 'front':
      return (hay.includes('cn2 gia') || hay.includes('9929') || hay.includes('cmin2') || hay.includes('香港') || hay.includes('日本')) && (hay.includes('1g') || hay.includes('2.5g') || hay.includes('10g') || hay.includes('500m'));
    case 'direct':
      return hay.includes('cn2') || hay.includes('9929') || hay.includes('cmin2') || hay.includes('4837') || hay.includes('软银') || hay.includes('iij') || hay.includes('直连');
    case 'ai_tk':
      return hay.includes('双isp') || hay.includes('双 isp') || hay.includes('家宽') || hay.includes('住宅') || hay.includes('原生') || hay.includes('tiktok') || hay.includes('chatgpt') || hay.includes('ai');
    case 'website':
      return d.recommendScore >= 4.4 && (hay.includes('nvme') || hay.includes('ssd')) && !hay.includes('nat');
    case 'budget':
      return annualCny <= 185;
    case 'storage':
      return /(\d{3,4}\s*g|\d+\s*tb)/i.test(d.storage || '') || hay.includes('大盘') || hay.includes('存储');
    default:
      return true;
  }
}

export const PAYMENT_LABELS: Record<string, { zh: string; en: string }> = {
  alipay: { zh: '支付宝', en: 'Alipay' },
  wechat: { zh: '微信支付', en: 'WeChat Pay' },
  paypal: { zh: 'PayPal', en: 'PayPal' },
  card: { zh: '信用卡', en: 'Card' },
  credit_card: { zh: '信用卡', en: 'Card' },
  crypto: { zh: '加密货币', en: 'Crypto' },
  usdt: { zh: 'USDT', en: 'USDT' },
  bank: { zh: '银行转账', en: 'Bank' },
  unionpay: { zh: '银联', en: 'UnionPay' },
};

export const VENDOR_TYPE_LABELS: Record<string, { zh: string; en: string }> = {
  cn_optimized: { zh: '三网优化 / 专线厂商', en: 'CN-Optimized IDC' },
  western_veteran: { zh: '欧美老牌 / 本土 IDC', en: 'Western Veteran IDC' },
  global_cloud: { zh: '全球一线大厂 / 欧洲云商', en: 'Global Tier-1 Cloud' },
  niche_offshore: { zh: '特色小众 / 离岸抗投诉', en: 'Niche / Offshore IDC' },
  budget_host: { zh: '高性价比年付 / 闪购厂商', en: 'Budget / Flash Host' },
  isp_residential: { zh: '家宽 / 双 ISP 特色厂商', en: 'Residential / Dual-ISP' },
  cloud_giant: { zh: '一线云厂商 / 欧洲大厂', en: 'Tier-1 Cloud / EU Giant' },
  offshore: { zh: '离岸 / 抗投诉特色商', en: 'Offshore / DMCA-Free' },
};

export const RISK_BADGE_LABELS: Record<string, { zh: string; en: string; cls: string }> = {
  tier_s: { zh: 'S 级口碑 · 稳健推荐', en: 'Tier-S · Trusted', cls: 'is-tier-s' },
  steady: { zh: '口碑稳健 · 靠谱推荐', en: 'Steady · Reliable', cls: 'is-tier-a' },
  tier_a: { zh: 'A 级口碑 · 靠谱老厂', en: 'Tier-A · Reliable', cls: 'is-tier-a' },
  tier_b: { zh: 'B 级口碑 · 常规观察', en: 'Tier-B · Standard', cls: 'is-tier-b' },
  caution: { zh: '避坑预警 · 谨慎下单', en: 'Caution · High Risk', cls: 'is-caution' },
};
