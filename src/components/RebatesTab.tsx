'use client';

import React, { useMemo, useState } from 'react';
import { Copy, CreditCard, ExternalLink, Gift, Landmark, TrendingUp } from 'lucide-react';
import { rebatesPayload, withBasePath } from '@/lib/data';
import { useApp } from './AppContext';

const CATEGORIES = [
  { id: 'all', zh: '全部福利', en: 'All' },
  { id: 'exchange', zh: '头部交易所返佣', en: 'Exchanges' },
  { id: 'u-card', zh: '虚拟卡 / 加密 U 卡', en: 'Crypto U-Cards' },
  { id: 'hk-card', zh: '港卡 / 海外银行', en: 'HK Banks' },
  { id: 'other', zh: '券商与跨境工具', en: 'Brokers & More' },
];

export function RebatesTab() {
  const { isEn, copyText } = useApp();
  const [cat, setCat] = useState('all');

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: rebatesPayload.items.length };
    for (const item of rebatesPayload.items) {
      map[item.category] = (map[item.category] || 0) + 1;
    }
    return map;
  }, []);

  const filtered = useMemo(() => {
    return rebatesPayload.items
      .filter((item) => cat === 'all' || item.category === cat)
      .sort((a, b) => {
        if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
        return (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
      });
  }, [cat]);

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', padding: '18px 20px 52px' }}>
      <div className="vps-list-panel" style={{ padding: '18px 20px', marginBottom: 16 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
          <Gift size={18} style={{ color: 'var(--accent)' }} />
          {isEn
            ? `Exclusive Fee Rebates, Crypto U-Cards & HK Banks (${rebatesPayload.items.length})`
            : `站长精选高额返佣 · 交易所 / 跨境 U 卡 / 港卡券商 (${rebatesPayload.items.length} 项)`}
        </h2>
        <p style={{ fontSize: 12.5, color: 'var(--muted)', marginTop: 4 }}>
          {isEn
            ? 'Official partner links offering maximum lifetime fee discounts, crypto card zero-fee trials, and HK bank account opening rewards.'
            : '官方渠道最高手续费返佣、海外 ChatGPT/VPS 支付专用虚拟 U 卡与香港数字银行开户奖励汇总，邀请码点击即可复制。'}
        </p>

        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', marginTop: 14 }}>
          {CATEGORIES.filter((c) => c.id === 'all' || (counts[c.id] || 0) > 0).map((c) => (
            <button
              key={c.id}
              type="button"
              className={`sort-pill-btn ${cat === c.id ? 'is-active' : ''}`}
              onClick={() => setCat(c.id)}
            >
              {c.id === 'exchange' && <TrendingUp size={13} />}
              {c.id === 'u-card' && <CreditCard size={13} />}
              {(c.id === 'hk-card' || c.id === 'other') && <Landmark size={13} />}
              <span>{isEn ? c.en : c.zh}</span>
              <span className="seg-inline-cnt tabular">{counts[c.id] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="vps-bento-grid">
        {filtered.map((item) => (
          <article key={String(item.id)} className="vps-bento-card">
            <div className="bento-card-upper">
              <div className="bento-card-top">
                <div className="bento-brand-group">
                  {item.logoUrl ? (
                    <span className="provider-logo-box size-md is-padded">
                      <img src={withBasePath(item.logoUrl)} alt="" width={36} height={36} loading="lazy" />
                    </span>
                  ) : (
                    <span
                      className="provider-logo-box size-md"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: 'var(--accent)',
                        color: '#fff',
                        fontWeight: 800,
                      }}
                    >
                      {item.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <div className="bento-brand-text">
                    <div className="bento-brand-row1">
                      <span className="bento-vendor-name">{item.name}</span>
                    </div>
                    <div className="bento-brand-row2">
                      <span className="route-badge sm tone-pine">{item.rebateRate || item.feeDiscount || '专属福利'}</span>
                    </div>
                  </div>
                </div>
                {item.badge && (
                  <span className="bento-status-pill is-live">
                    <i className="bento-status-dot" />
                    <span className="bento-status-text">{item.badge}</span>
                  </span>
                )}
              </div>

              {item.cardImageUrl && (
                <div
                  style={{
                    margin: '10px 0 6px',
                    borderRadius: 10,
                    overflow: 'hidden',
                    background: 'var(--surface)',
                    border: '1px solid var(--border)',
                    height: 120,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <img
                    src={withBasePath(item.cardImageUrl)}
                    alt={item.name}
                    loading="lazy"
                    style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                  />
                </div>
              )}

              {item.feeDiscount && (
                <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--accent)', marginTop: 6 }}>
                  {item.feeDiscount}
                </div>
              )}
              {item.conditions && (
                <p style={{ fontSize: 12.5, lineHeight: 1.55, color: 'var(--ink-2)', margin: '6px 0' }}>
                  {item.conditions}
                </p>
              )}
            </div>

            <div className="bento-card-foot">
              <div>
                {item.inviteCode ? (
                  <button
                    type="button"
                    className="bento-ticket-code mono"
                    onClick={() => copyText(item.inviteCode!, isEn ? 'invite code' : '邀请码')}
                  >
                    <span className="compact-code-text">邀请码: {item.inviteCode}</span>
                    <Copy size={11} />
                  </button>
                ) : (
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{isEn ? 'Link auto-applied' : '链接直达自动生效'}</span>
                )}
              </div>
              <a
                href={item.signupUrl || item.cardDetailUrl || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="app-btn bento-cta-btn"
              >
                <span>{isEn ? 'Claim Offer' : '直达开户'}</span>
                <ExternalLink size={12.5} />
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
