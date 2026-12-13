'use client';

import React from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Bell,
  Check,
  Copy,
  ExternalLink,
  Layers,
  Scale,
  Server,
  Star,
  Terminal,
  X,
} from 'lucide-react';
import type { Deal } from '@/lib/types';
import {
  formatCycle,
  formatPrice,
  getBenchmarksForDeal,
  getCompactRouteBadge,
  getDealOutboundUrl,
  getDiscountPct,
  getRegionLabel,
  getShortCpuMem,
  PAYMENT_LABELS,
  toCny,
} from '@/lib/data';
import { ProviderLogo } from './BrandMark';
import { ServiceIcons } from './ServiceIcons';
import { useApp } from './AppContext';

export function DealBentoCard({
  deal,
  onQuickView,
}: {
  deal: Deal;
  onQuickView?: (deal: Deal) => void;
}) {
  const { isEn, copyText, compareSlugs, toggleCompare, setRestockDeal } = useApp();
  const route = getCompactRouteBadge(deal.routeType);
  const cny = Math.round(toCny(deal.price, deal.currency));
  const discount = getDiscountPct(deal.price, deal.originalPrice);
  const isOos = deal.stockStatus === 'out_of_stock';
  const isLimited = deal.stockStatus === 'limited';
  const variantCount = deal.variants?.length || 0;
  const isCompared = compareSlugs.includes(deal.slug);

  const statusCls = isOos ? 'is-oos' : isLimited ? 'is-limited' : 'is-live';
  const statusText = isOos
    ? isEn
      ? 'Sold Out'
      : '暂时缺货'
    : isLimited
      ? isEn
        ? 'Limited'
        : '限量抢购'
      : isEn
        ? 'In Stock'
        : '现货有货';

  return (
    <article
      role="button"
      tabIndex={0}
      onClick={() => onQuickView?.(deal)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onQuickView?.(deal);
        }
      }}
      className={`vps-bento-card theme-glow-${deal.providerAccentTheme || 'pine'} ${isOos ? 'is-oos-card' : ''} ${deal.isPinned ? 'is-pinned-card' : ''}`}
    >
      <div className="bento-card-upper">
        <div className="bento-card-top">
          <div className="bento-brand-group">
            <ProviderLogo
              slug={deal.providerSlug}
              name={deal.providerName}
              accentTheme={deal.providerAccentTheme}
              size="md"
            />
            <div className="bento-brand-text">
              <div className="bento-brand-row1">
                <Link
                  href={`/providers/${deal.providerSlug}/`}
                  className="bento-vendor-name"
                  onClick={(e) => e.stopPropagation()}
                  style={{ color: 'inherit', textDecoration: 'none' }}
                >
                  {deal.providerName}
                </Link>
                <span className="bento-inline-score tabular" title={`评分 ${deal.recommendScore.toFixed(1)} / 5.0`}>
                  <Star size={11} fill="currentColor" />
                  {deal.recommendScore.toFixed(1)}
                </span>
              </div>
              <div className="bento-brand-row2">
                <span className="bento-region-text">{getRegionLabel(deal.regionGroup, isEn)}</span>
                <span className="bento-meta-dot">·</span>
                <span className={`route-badge sm ${route.tone}`}>{route.label}</span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleCompare(deal.slug);
              }}
              title={isCompared ? (isEn ? 'Remove from compare' : '移出对比') : isEn ? 'Add to compare' : '加入对比'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 24,
                height: 24,
                borderRadius: 6,
                border: '1px solid var(--border)',
                background: isCompared ? 'var(--accent)' : 'var(--surface)',
                color: isCompared ? '#fff' : 'var(--muted)',
                cursor: 'pointer',
              }}
            >
              {isCompared ? <Check size={12} /> : <Scale size={12} />}
            </button>
            <span className={`bento-status-pill ${statusCls}`} title={`${route.label} · ${formatPrice(deal.price, deal.currency)}${formatCycle(deal.billingCycle, isEn)}`}>
              <i className="bento-status-dot" aria-hidden="true" />
              <span className="bento-status-text">{statusText}</span>
            </span>
          </div>
        </div>

        <div className="bento-title-wrap">
          <Link
            className="bento-card-title"
            title={deal.title}
            href={`/deals/${deal.slug}/`}
            onClick={(e) => e.stopPropagation()}
          >
            {deal.title}
          </Link>
        </div>

        <div className="bento-spec-strip tabular">
          <div className="bento-spec-pill">
            <strong className="bento-spec-val">{getShortCpuMem(deal.cpu, deal.memory)}</strong>
            <span className="bento-spec-label">{isEn ? 'CPU · RAM' : '核心 · 内存'}</span>
          </div>
          <div className="bento-spec-pill">
            <strong className="bento-spec-val" title={deal.storage}>
              {deal.storage || '-'}
            </strong>
            <span className="bento-spec-label">{isEn ? 'Storage' : '存储介质'}</span>
          </div>
          <div className="bento-spec-pill">
            <strong className="bento-spec-val" title={deal.traffic}>
              {deal.traffic || '-'}
            </strong>
            <span className="bento-spec-label">{isEn ? 'Traffic' : '月流量'}</span>
          </div>
          <div className="bento-spec-pill">
            <strong className="bento-spec-val" title={deal.bandwidth}>
              {deal.bandwidth || '-'}
            </strong>
            <span className="bento-spec-label">{isEn ? 'Port' : '端口峰值'}</span>
          </div>
        </div>

        <ServiceIcons support={deal.serviceSupport} isEn={isEn} />
      </div>

      <div className="bento-card-foot">
        <div className="bento-price-group">
          <div className="bento-price-main tabular">
            <span className="bento-price-num">{formatPrice(deal.price, deal.currency)}</span>
            {variantCount > 1 && <span className="price-from-tag">{isEn ? '+' : '起'}</span>}
            <span className="price-unit">{formatCycle(deal.billingCycle, isEn)}</span>
            {discount && <span className="bento-off-tag">-{discount}%</span>}
          </div>
          <div className="bento-price-sub">
            <span className="tabular">
              ≈¥{cny}
              {variantCount > 1 ? (isEn ? '+' : '起') : ''}
            </span>
            {deal.isRecurringPrice && (
              <span className="recurring-tag">{isEn ? 'Recurring' : '续费同价'}</span>
            )}
          </div>
        </div>

        <div className="bento-action-group">
          {deal.promoCode && (
            <button
              type="button"
              className="bento-ticket-code mono"
              title={`${isEn ? 'Copy promo code' : '点击复制优惠码'}: ${deal.promoCode}`}
              onClick={(e) => {
                e.stopPropagation();
                copyText(deal.promoCode!, isEn ? 'promo code' : '优惠码');
              }}
            >
              <span className="compact-code-text">{deal.promoCode}</span>
              <Copy size={11} />
            </button>
          )}
          {isOos ? (
            <button
              type="button"
              className="app-btn bento-cta-btn secondary"
              onClick={(e) => {
                e.stopPropagation();
                setRestockDeal(deal);
              }}
            >
              <Bell size={12.5} />
              <span>{isEn ? 'Alert' : '补货提醒'}</span>
            </button>
          ) : (
            <div className="tpc-popover-anchor is-tiers-anchor">
              <Link
                className="app-btn bento-cta-btn"
                href={`/deals/${deal.slug}/`}
                onClick={(e) => e.stopPropagation()}
                title={isEn ? 'View plan specs & order' : '查看各档位与套餐详情'}
              >
                <span>
                  {variantCount > 1
                    ? isEn
                      ? `${variantCount} Tiers`
                      : `${variantCount}档规格`
                    : isEn
                      ? 'Details'
                      : '查看详情'}
                </span>
                <ArrowUpRight size={13} />
              </Link>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

export function DealCompactRow({
  deal,
  onQuickView,
}: {
  deal: Deal;
  onQuickView?: (deal: Deal) => void;
}) {
  const { isEn, copyText, compareSlugs, toggleCompare } = useApp();
  const route = getCompactRouteBadge(deal.routeType);
  const cny = Math.round(toCny(deal.price, deal.currency));
  const isOos = deal.stockStatus === 'out_of_stock';
  const isCompared = compareSlugs.includes(deal.slug);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onQuickView?.(deal)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onQuickView?.(deal);
        }
      }}
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(160px, 1.3fr) minmax(220px, 2.2fr) minmax(180px, 1.5fr) minmax(120px, 0.9fr) auto',
        gap: 12,
        alignItems: 'center',
        padding: '11px 14px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--card)',
        cursor: 'pointer',
        opacity: isOos ? 0.7 : 1,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
        <ProviderLogo slug={deal.providerSlug} name={deal.providerName} accentTheme={deal.providerAccentTheme} size="sm" />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 13, color: 'var(--ink)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {deal.providerName}
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: 5 }}>
            <span>{getRegionLabel(deal.regionGroup, isEn)}</span>
            <span className={`route-badge sm ${route.tone}`}>{route.label}</span>
          </div>
        </div>
      </div>

      <div style={{ minWidth: 0 }}>
        <Link
          href={`/deals/${deal.slug}/`}
          onClick={(e) => e.stopPropagation()}
          style={{
            fontWeight: 650,
            fontSize: 13,
            color: 'var(--ink)',
            textDecoration: 'none',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {deal.title}
        </Link>
      </div>

      <div className="tabular" style={{ fontSize: 12, color: 'var(--ink-2)', lineHeight: 1.45 }}>
        <div>
          <strong>{getShortCpuMem(deal.cpu, deal.memory)}</strong> · {deal.storage}
        </div>
        <div style={{ color: 'var(--muted)', fontSize: 11.5 }}>
          {deal.traffic} @ {deal.bandwidth}
        </div>
      </div>

      <div className="tabular">
        <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--accent)' }}>
          {formatPrice(deal.price, deal.currency)}
          <span style={{ fontSize: 11, fontWeight: 500, color: 'var(--muted)' }}>{formatCycle(deal.billingCycle, isEn)}</span>
        </div>
        <div style={{ fontSize: 11, color: 'var(--muted)' }}>
          ≈¥{cny} {deal.isRecurringPrice ? (isEn ? '· Recur' : '· 续费同价') : ''}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleCompare(deal.slug);
          }}
          style={{
            height: 28,
            padding: '0 8px',
            borderRadius: 6,
            border: '1px solid var(--border)',
            background: isCompared ? 'var(--accent)' : 'var(--surface)',
            color: isCompared ? '#fff' : 'var(--ink-2)',
            fontSize: 11.5,
            cursor: 'pointer',
          }}
        >
          {isCompared ? (isEn ? 'Added' : '已选') : isEn ? 'Cmp' : '对比'}
        </button>
        {deal.promoCode && (
          <button
            type="button"
            className="bento-ticket-code mono"
            onClick={(e) => {
              e.stopPropagation();
              copyText(deal.promoCode!, isEn ? 'promo code' : '优惠码');
            }}
          >
            {deal.promoCode.slice(0, 10)}
          </button>
        )}
        <a
          href={getDealOutboundUrl(deal)}
          target="_blank"
          rel="noopener noreferrer"
          className="app-btn sm"
          onClick={(e) => e.stopPropagation()}
        >
          {isEn ? 'Order' : '直达'}
          <ExternalLink size={11.5} />
        </a>
      </div>
    </div>
  );
}

export function DealQuickViewModal({
  deal,
  onClose,
}: {
  deal: Deal | null;
  onClose: () => void;
}) {
  const { isEn, copyText, compareSlugs, toggleCompare, setRestockDeal } = useApp();
  if (!deal) return null;

  const route = getCompactRouteBadge(deal.routeType);
  const benchmarks = getBenchmarksForDeal(deal.slug);
  const outbound = getDealOutboundUrl(deal);
  const isCompared = compareSlugs.includes(deal.slug);
  const cny = Math.round(toCny(deal.price, deal.currency));

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 1200,
        background: 'rgba(15, 23, 42, 0.56)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 780,
          maxHeight: '88vh',
          overflowY: 'auto',
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 14,
          boxShadow: '0 24px 64px rgba(0,0,0,0.28)',
          padding: '20px 22px',
          color: 'var(--ink)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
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
              </div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{deal.location}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              color: 'var(--ink)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
            }}
          >
            <X size={16} />
          </button>
        </div>

        <h2 style={{ fontSize: 17, fontWeight: 750, lineHeight: 1.4, marginBottom: 14 }}>{deal.title}</h2>

        <div
          className="tabular"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 8,
            marginBottom: 14,
          }}
        >
          {[
            [isEn ? 'CPU' : '处理器 CPU', deal.cpu],
            [isEn ? 'Memory' : '内存 RAM', deal.memory],
            [isEn ? 'Storage' : '硬盘存储', deal.storage],
            [isEn ? 'Traffic' : '月流量', deal.traffic],
            [isEn ? 'Port Speed' : '端口带宽', deal.bandwidth],
            ['IPv4 / IP', deal.ipv4 || '1 IPv4'],
          ].map(([label, val]) => (
            <div
              key={label}
              style={{
                padding: '9px 11px',
                borderRadius: 9,
                background: 'var(--surface)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>{label}</div>
              <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{val || '-'}</div>
            </div>
          ))}
        </div>

        <ServiceIcons support={deal.serviceSupport} isEn={isEn} />

        {deal.editorNote && (
          <div
            style={{
              marginTop: 14,
              padding: '11px 13px',
              borderRadius: 10,
              background: 'var(--accent-tint)',
              border: '1px solid var(--positive-border)',
              fontSize: 13,
              lineHeight: 1.6,
              color: 'var(--ink-2)',
            }}
          >
            <strong style={{ color: 'var(--accent)' }}>{isEn ? 'Editor Note: ' : '编辑点评：'}</strong>
            {deal.editorNote}
          </div>
        )}

        {deal.variants && deal.variants.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 750, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Layers size={14} />
              {isEn ? `Plan Tiers (${deal.variants.length})` : `全部可选档位 (${deal.variants.length} 档)`}
            </div>
            <div style={{ overflowX: 'auto', border: '1px solid var(--border)', borderRadius: 10 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12.5 }}>
                <thead>
                  <tr style={{ background: 'var(--surface)', textAlign: 'left' }}>
                    <th style={{ padding: '8px 10px' }}>{isEn ? 'Tier' : '方案名称'}</th>
                    <th style={{ padding: '8px 10px' }}>{isEn ? 'Specs' : '配置'}</th>
                    <th style={{ padding: '8px 10px' }}>{isEn ? 'Network' : '流量 / 带宽'}</th>
                    <th style={{ padding: '8px 10px' }}>{isEn ? 'Price' : '折后价'}</th>
                    <th style={{ padding: '8px 10px' }} />
                  </tr>
                </thead>
                <tbody>
                  {deal.variants.map((v, idx) => (
                    <tr key={idx} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: '8px 10px', fontWeight: 650 }}>{v.name}</td>
                      <td style={{ padding: '8px 10px' }} className="tabular">
                        {[v.cpu, v.memory, v.storage].filter(Boolean).join(' / ') || '-'}
                      </td>
                      <td style={{ padding: '8px 10px' }} className="tabular">
                        {[v.traffic, v.bandwidth].filter(Boolean).join(' @ ') || '-'}
                      </td>
                      <td style={{ padding: '8px 10px', fontWeight: 750, color: 'var(--accent)' }} className="tabular">
                        {formatPrice(v.price, v.currency || deal.currency)}
                        {formatCycle(v.billingCycle || deal.billingCycle, isEn)}
                      </td>
                      <td style={{ padding: '8px 10px', textAlign: 'right' }}>
                        <a
                          href={v.affUrl || outbound}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="app-btn sm"
                        >
                          {isEn ? 'Buy' : '选购'}
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {benchmarks.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 13, fontWeight: 750, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Server size={14} />
              {isEn ? '3-Network Probe Results' : '独立探针三网实测'}
            </div>
            <div style={{ display: 'grid', gap: 8 }}>
              {benchmarks.slice(0, 2).map((b, i) => (
                <div
                  key={i}
                  className="tabular"
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 12,
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 12px',
                    borderRadius: 9,
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    fontSize: 12.5,
                  }}
                >
                  <div>
                    <strong>{b.nodeName}</strong>{' '}
                    <span className="mono" style={{ color: 'var(--muted)' }}>
                      ({b.targetIp})
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                    <span>电信: <strong>{b.ct?.avgMs ? `${Math.round(b.ct.avgMs)}ms` : '-'}</strong></span>
                    <span>联通: <strong>{b.cu?.avgMs ? `${Math.round(b.cu.avgMs)}ms` : '-'}</strong></span>
                    <span>移动: <strong>{b.cm?.avgMs ? `${Math.round(b.cm.avgMs)}ms` : '-'}</strong></span>
                    <span style={{ color: 'var(--accent)', fontWeight: 700 }}>评分 {b.score}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {deal.testIp && (
          <div
            style={{
              marginTop: 14,
              padding: '10px 12px',
              borderRadius: 9,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              flexWrap: 'wrap',
              fontSize: 12.5,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
              <Terminal size={14} />
              <span>{isEn ? 'Test IP:' : '官方测试 IP：'}</span>
              <code className="mono" style={{ fontWeight: 700 }}>{deal.testIp}</code>
            </div>
            <button
              type="button"
              className="stayhere-pref-btn"
              onClick={() => copyText(deal.testIp!, '测试 IP')}
            >
              <Copy size={12} />
              <span>{isEn ? 'Copy IP' : '复制 IP'}</span>
            </button>
          </div>
        )}

        {deal.providerPaymentMethods?.length > 0 && (
          <div style={{ marginTop: 12, display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', fontSize: 12 }}>
            <span style={{ color: 'var(--muted)' }}>{isEn ? 'Payments:' : '支持支付：'}</span>
            {deal.providerPaymentMethods.map((pm) => (
              <span key={pm} className="route-badge sm tone-slate">
                {PAYMENT_LABELS[pm]?.[isEn ? 'en' : 'zh'] || pm}
              </span>
            ))}
          </div>
        )}

        <div
          style={{
            marginTop: 18,
            paddingTop: 14,
            borderTop: '1px solid var(--border)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div className="tabular">
            <span style={{ fontSize: 20, fontWeight: 800, color: 'var(--accent)' }}>
              {formatPrice(deal.price, deal.currency)}
            </span>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>{formatCycle(deal.billingCycle, isEn)}</span>
            <span style={{ marginLeft: 8, fontSize: 12.5, color: 'var(--muted)' }}>≈¥{cny}</span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="stayhere-pref-btn"
              onClick={() => toggleCompare(deal.slug)}
            >
              <Scale size={13} />
              <span>{isCompared ? (isEn ? 'Compared' : '已加入对比') : isEn ? 'Compare' : '加入对比'}</span>
            </button>
            {deal.promoCode && (
              <button
                type="button"
                className="stayhere-pref-btn mono"
                onClick={() => copyText(deal.promoCode!, isEn ? 'promo code' : '优惠码')}
              >
                <Copy size={13} />
                <span>{deal.promoCode}</span>
              </button>
            )}
            <Link href={`/deals/${deal.slug}/`} className="stayhere-pref-btn" onClick={onClose}>
              <span>{isEn ? 'Full Page' : '完整详情页'}</span>
            </Link>
            {deal.stockStatus === 'out_of_stock' ? (
              <button
                type="button"
                className="app-btn"
                onClick={() => {
                  onClose();
                  setRestockDeal(deal);
                }}
              >
                <Bell size={14} />
                <span>{isEn ? 'Notify on Restock' : '订阅补货通知'}</span>
              </button>
            ) : (
              <a href={outbound} target="_blank" rel="noopener noreferrer" className="app-btn">
                <span>{isEn ? 'Go to Official Offer' : '直达官网抢购'}</span>
                <ExternalLink size={14} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
