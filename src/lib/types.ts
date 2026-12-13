export interface DealVariant {
  name: string;
  cpu?: string;
  memory?: string;
  storage?: string;
  traffic?: string;
  bandwidth?: string;
  ipv4?: string;
  price: number;
  originalPrice?: number | null;
  currency?: string;
  billingCycle?: string;
  promoCode?: string;
  affUrl?: string;
  note?: string;
}

export interface DatacenterNode {
  name: string;
  region?: string;
  testIp?: string;
  lookingGlassUrl?: string;
  routeNote?: string;
}

export interface BonusGuide {
  title?: string | null;
  steps?: string[] | null;
  threadUrl?: string | null;
  threadLabel?: string | null;
  replyTemplate?: string | null;
}

export interface ServiceSupportItem {
  id?: string;
  name?: string;
  status: 'ok' | 'warn' | 'no' | 'blocked' | 'unknown' | string;
  note?: string;
  reasonZh?: string;
  reasonEn?: string;
}

export type ServiceSupportValue = ServiceSupportItem[] | Record<string, ServiceSupportItem | string> | null;

export interface Deal {
  id: number;
  providerId: number;
  providerName: string;
  providerSlug: string;
  providerWebsiteUrl: string;
  providerAffUrl: string;
  providerPaymentMethods: string[];
  providerTags: string[];
  providerAccentTheme: string;
  slug: string;
  title: string;
  section: string;
  campaignTag?: string | null;
  regionGroup: string;
  location: string;
  routeType: string;
  cpu: string;
  memory: string;
  storage: string;
  traffic: string;
  bandwidth: string;
  ipv4: string;
  price: number;
  originalPrice?: number | null;
  currency: string;
  billingCycle: string;
  isRecurringPrice?: boolean;
  codeType?: string | null;
  promoCode?: string | null;
  affUrl?: string | null;
  hasAff?: boolean;
  stockStatus: string;
  isPinned?: boolean;
  isTodayPick?: boolean;
  todayPickOrder?: number | null;
  recommendScore: number;
  testIp?: string | null;
  variants?: DealVariant[] | null;
  datacenterNodes?: DatacenterNode[] | null;
  bonusGuide?: BonusGuide | string | null;
  networkInfo?: string | null;
  sortOrder?: number;
  editorNote?: string | null;
  clickCount?: number;
  updatedAt?: string;
  createdAt?: string;
  serviceSupport?: ServiceSupportValue;
  serviceSupportVerified?: boolean;
}

export interface Provider {
  id: number;
  name: string;
  slug: string;
  websiteUrl: string;
  affUrl: string;
  paymentMethods: string[];
  tags: string[];
  accentTheme: string;
  sortOrder: number;
  createdAt?: string;
}

export interface ProviderProfile {
  foundedYear?: number;
  headquarters?: string;
  vendorType?: string;
  riskLevel?: string;
  cautionKind?: string;
  reputationScore?: number;
  asnOrInfra?: string;
  refundPolicy?: string;
  supportStyle?: string;
  tagline?: string;
  background?: string;
  blackHistory?: string[];
  pros?: string[];
  cons?: string[];
  communityQuotes?: Array<{
    source: string;
    sentiment: string;
    authorTag: string;
    comment: string;
  }>;
  bestFor?: string;
  avoidIf?: string;
}

export interface Airport {
  id: number;
  name: string;
  slug: string;
  websiteUrl: string;
  affUrl: string;
  startingPrice: number;
  currency: string;
  billingCycle: string;
  monthlyPriceCny: number;
  trafficGb?: number;
  trafficLabel: string;
  peakSpeed: string;
  deviceLimit: string;
  lineType: string;
  lineBadge: string;
  protocols: string | string[];
  paymentMethods: string[];
  tags: string[];
  promoCode?: string;
  commissionHint?: string;
  accentTheme: string;
  recommendScore: number;
  isPinned?: boolean;
  status: string;
  sortOrder?: number;
  description: string;
  clickCount?: number;
}

export interface ClientApp {
  id: string;
  name: string;
  alias: string;
  description: string;
  descriptionEn: string;
  kernel: string;
  kernelLabel: string;
  isOpenSource: boolean;
  isFree: boolean;
  priceLabel: string;
  priceLabelEn: string;
  platforms: string[];
  starsOrMetric: string;
  metricLabel: string;
  metricLabelEn: string;
  downloadUrl: string;
  repoOrSiteLabel: string;
  accent: string;
  monogram: string;
  logoUrl?: string;
  logoStyle?: string;
  recommended?: boolean;
}

export interface RebateItem {
  id: string | number;
  name: string;
  category: string;
  logoUrl?: string;
  cardImageUrl?: string;
  rebateRate: string;
  conditions?: string;
  feeDiscount?: string;
  inviteCode?: string;
  signupUrl: string;
  badge?: string;
  pinned?: boolean;
  sortOrder?: number;
  cardDetailUrl?: string;
}

export interface CarrierMetric {
  avgMs?: number | null;
  minMs?: number | null;
  maxMs?: number | null;
  p95Ms?: number | null;
  jitterMs?: number | null;
  lossPct?: number | null;
  reachable?: boolean;
  samples?: number;
  grade?: string;
}

export interface BenchmarkItem {
  dealId: number;
  dealSlug: string;
  providerName: string;
  providerSlug: string;
  providerAccentTheme: string;
  dealTitle: string;
  regionGroup: string;
  location: string;
  routeType: string;
  nodeName: string;
  targetIp: string;
  lookingGlassUrl?: string;
  price: number;
  currency: string;
  billingCycle: string;
  cpu: string;
  memory: string;
  storage: string;
  traffic: string;
  bandwidth: string;
  stockStatus: string;
  clickCount?: number;
  isTodayPick?: boolean;
  intel?: {
    asn?: string;
    org?: string;
    country?: string;
    city?: string;
    ipType?: string;
    isNative?: boolean;
    isResidential?: boolean;
    riskScore?: number | null;
    riskLabel?: string;
  } | null;
  ct?: CarrierMetric | null;
  cu?: CarrierMetric | null;
  cm?: CarrierMetric | null;
  global?: CarrierMetric | null;
  lastSampledAt?: string;
  sampleCount?: number;
  score: number;
  verdictZh?: string;
  verdictEn?: string;
}

export interface RankingProvider {
  slug: string;
  name: string;
  accentTheme: string;
  paymentMethods: string[];
  tags: string[];
  foundedYear?: number;
  yearsOperating?: number;
  headquarters?: string;
  tagline?: string;
  vendorType?: string;
  vendorTypeLabel?: string;
  vendorTypeLabelEn?: string;
  riskLevel?: string;
  riskBadgeLabel?: string;
  riskBadgeLabelEn?: string;
  reputationScore?: number;
  dealCount?: number;
  inStockCount?: number;
  minAnnualCny?: number | null;
  probeScore?: number | null;
  ctMs?: number | null;
  cuMs?: number | null;
  cmMs?: number | null;
  compositeScore?: number;
  [key: string]: unknown;
}

export interface RankingDeal {
  id: number;
  slug: string;
  title: string;
  providerSlug: string;
  providerName: string;
  providerAccentTheme: string;
  regionGroup: string;
  location: string;
  routeType: string;
  cpu: string;
  memory: string;
  storage: string;
  traffic: string;
  bandwidth: string;
  price: number;
  currency: string;
  billingCycle: string;
  annualPriceCny?: number | null;
  monthlyPriceCny?: number | null;
  recommendScore?: number;
  probeScore?: number | null;
  ctMs?: number | null;
  cuMs?: number | null;
  cmMs?: number | null;
  stockStatus?: string;
  [key: string]: unknown;
}

export interface BestGuide {
  slug: string;
  title: string;
  h1: string;
  description: string;
  intro: string;
  dealSlugs: string[];
  pitfalls: string[];
  faqs: Array<{ q: string; a: string }>;
}

export interface LogoMeta {
  url: string;
  style?: 'cover' | 'padded' | 'circle' | string;
}
