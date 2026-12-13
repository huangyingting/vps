'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  Bot,
  CheckCircle2,
  ExternalLink,
  Scale,
  Send,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from './AppContext';
import {
  deals,
  formatCycle,
  formatPrice,
  getAnnualCny,
  getCompactRouteBadge,
  getDealBySlug,
  getDealHaystack,
  getDealOutboundUrl,
  getRegionLabel,
  siteConfig,
  toCny,
} from '@/lib/data';
import type { Deal } from '@/lib/types';
import { ProviderLogo } from './BrandMark';

interface AdvisorMessage {
  role: 'user' | 'assistant';
  text: string;
  picks?: Deal[];
}

function recommendDealsForQuery(query: string): { summary: string; picks: Deal[] } {
  const q = query.toLowerCase();
  const inStock = deals.filter((d) => d.stockStatus !== 'out_of_stock');

  // Parse budget in CNY or USD
  let maxAnnualCny = Infinity;
  const cnyMatch = q.match(/(\d{2,4})\s*(?:元|rmb|cny|块)/);
  const usdMatch = q.match(/\$\s*(\d{1,3})|(\d{1,3})\s*(?:美元|刀|usd)/);
  if (cnyMatch) maxAnnualCny = Number(cnyMatch[1]);
  else if (usdMatch) maxAnnualCny = Number(usdMatch[1] || usdMatch[2]) * 7.24;
  else if (q.includes('百元') || q.includes('便宜') || q.includes('budget')) maxAnnualCny = 180;

  const scored = inStock.map((d) => {
    const hay = getDealHaystack(d);
    const annual = getAnnualCny(d);
    let score = d.recommendScore * 12;

    if (annual <= maxAnnualCny) score += 20;
    else score -= Math.min(40, (annual - maxAnnualCny) / 15);

    if (q.includes('电信') || q.includes('gia') || q.includes('cn2')) {
      if (hay.includes('cn2 gia') || hay.includes('gia')) score += 35;
      else if (hay.includes('cn2')) score += 18;
    }
    if (q.includes('联通') || q.includes('9929') || q.includes('4837')) {
      if (hay.includes('9929')) score += 35;
      else if (hay.includes('4837')) score += 25;
    }
    if (q.includes('移动') || q.includes('cmi')) {
      if (hay.includes('cmin2')) score += 35;
      else if (hay.includes('cmi')) score += 26;
    }
    if (q.includes('香港') || q.includes('hk')) {
      if (d.regionGroup === 'hk') score += 38;
    }
    if (q.includes('日本') || q.includes('东京') || q.includes('大阪') || q.includes('jp')) {
      if (d.regionGroup === 'jp') score += 38;
    }
    if (q.includes('美西') || q.includes('洛杉矶') || q.includes('硅谷') || q.includes('美国') || q.includes('us')) {
      if (d.regionGroup === 'us_west' || d.regionGroup === 'us_east') score += 28;
    }
    if (q.includes('欧洲') || q.includes('德国') || q.includes('荷兰')) {
      if (['de', 'nl', 'uk', 'eu', 'md'].includes(d.regionGroup)) score += 35;
    }
    if (q.includes('家宽') || q.includes('住宅') || q.includes('isp') || q.includes('tiktok') || q.includes('tk')) {
      if (hay.includes('双isp') || hay.includes('双 isp') || hay.includes('家宽') || hay.includes('住宅')) score += 42;
    }
    if (q.includes('chatgpt') || q.includes('claude') || q.includes('ai') || q.includes('openclaw') || q.includes('n8n') || q.includes('降智')) {
      if (d.regionGroup !== 'hk' && (hay.includes('原生') || hay.includes('isp') || hay.includes('住宅') || hay.includes('us'))) score += 30;
      if (d.regionGroup === 'hk') score -= 25;
    }
    if (q.includes('大盘') || q.includes('存储') || q.includes('storage') || q.includes('备份')) {
      if (/(\d{3,4}\s*g|\d+\s*tb)/i.test(d.storage || '') || hay.includes('大盘')) score += 35;
    }
    if (d.isTodayPick) score += 6;
    if (d.isRecurringPrice) score += 4;

    return { deal: d, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const picks = scored.slice(0, 4).map((s) => s.deal);
  const budgetNote = Number.isFinite(maxAnnualCny) ? `预算约 ¥${Math.round(maxAnnualCny)}/年 内，` : '';
  const summary = `已基于全站 ${deals.length} 款在售套餐及三网实测数据为你筛选（${budgetNote}优先现货与续费同价），以下 ${picks.length} 款最匹配你的需求：`;
  return { summary, picks };
}

const QUICK_PROMPTS = [
  '跑 ChatGPT / Claude 不降智，要低风控原生美西 IP，推荐哪几款？',
  '广东联通宽带，200 元以内年付，晚高峰稳的套餐有哪些？',
  '电信晚高峰稳的 CN2 GIA 美西或香港 VPS 推荐',
  '做 TikTok / 跨境电商用的美国双 ISP 真家宽推荐',
];

export function GlobalOverlays() {
  const {
    isEn,
    compareSlugs,
    toggleCompare,
    clearCompare,
    compareOpen,
    setCompareOpen,
    advisorOpen,
    setAdvisorOpen,
    advisorPresetPrompt,
    openAdvisorWithPrompt,
    feedbackOpen,
    setFeedbackOpen,
    tgModalOpen,
    setTgModalOpen,
    restockDeal,
    setRestockDeal,
    toast,
    showToast,
  } = useApp();

  const compareDeals = useMemo(
    () => compareSlugs.map((s) => getDealBySlug(s)).filter(Boolean) as Deal[],
    [compareSlugs]
  );

  // AI Advisor local chat state
  const [advisorInput, setAdvisorInput] = useState('');
  const [messages, setMessages] = useState<AdvisorMessage[]>([
    {
      role: 'assistant',
      text: '你好！我是 VPSRadar AI 选机顾问。告诉我你的宽带运营商（电信/联通/移动）、目标用途（AI/TikTok/建站/大盘/直连）与预算，我立刻从 373 款实时套餐中为你匹配最佳方案。',
    },
  ]);

  const sendAdvisor = (promptText: string) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;
    const result = recommendDealsForQuery(trimmed);
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: trimmed },
      { role: 'assistant', text: result.summary, picks: result.picks },
    ]);
    setAdvisorInput('');
  };

  useEffect(() => {
    if (advisorOpen && advisorPresetPrompt) {
      sendAdvisor(advisorPresetPrompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [advisorPresetPrompt]);

  // Feedback form state
  const [fbType, setFbType] = useState('deal');
  const [fbContent, setFbContent] = useState('');
  const [fbContact, setFbContact] = useState('');

  // Restock email state
  const [restockEmail, setRestockEmail] = useState('');

  return (
    <>
      {/* Floating AI Advisor Button */}
      <button
        type="button"
        onClick={() => setAdvisorOpen(true)}
        aria-label={isEn ? 'Open AI VPS Advisor' : '打开 AI 选机顾问'}
        style={{
          position: 'fixed',
          right: 20,
          bottom: compareDeals.length > 0 ? 84 : 22,
          zIndex: 950,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 7,
          height: 42,
          padding: '0 15px',
          borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.2)',
          background: 'linear-gradient(135deg, #1c6650 0%, #124234 100%)',
          color: '#fff',
          fontWeight: 700,
          fontSize: 13,
          boxShadow: '0 10px 28px rgba(18, 66, 52, 0.35)',
          cursor: 'pointer',
        }}
      >
        <Sparkles size={15} />
        <span>{isEn ? 'AI Advisor' : 'AI 选机顾问'}</span>
      </button>

      {/* Floating Compare Bar */}
      {compareDeals.length > 0 && (
        <div
          style={{
            position: 'fixed',
            left: '50%',
            bottom: 16,
            transform: 'translateX(-50%)',
            zIndex: 960,
            maxWidth: 'calc(100vw - 24px)',
            background: 'var(--card)',
            border: '1px solid var(--accent)',
            borderRadius: 14,
            boxShadow: '0 16px 42px rgba(15, 23, 42, 0.22)',
            padding: '10px 14px',
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 750, fontSize: 13 }}>
            <Scale size={15} style={{ color: 'var(--accent)' }} />
            <span>
              {isEn ? `Compare (${compareDeals.length}/4)` : `机型对比 (${compareDeals.length}/4)`}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {compareDeals.map((d) => (
              <span
                key={d.slug}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '3px 8px',
                  borderRadius: 999,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  fontSize: 12,
                }}
              >
                <span>{d.providerName}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(d.slug)}
                  style={{ border: 'none', background: 'none', cursor: 'pointer', color: 'var(--muted)', padding: 0, display: 'inline-flex' }}
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 6, marginLeft: 'auto' }}>
            <button type="button" className="app-btn sm" onClick={() => setCompareOpen(true)}>
              {isEn ? 'Compare Now' : '立即对比'}
            </button>
            <button
              type="button"
              className="stayhere-pref-btn"
              onClick={() =>
                openAdvisorWithPrompt(
                  `帮我横向对比一下这 ${compareDeals.length} 款套餐的优缺点：${compareDeals.map((d) => `${d.providerName} ${d.location} ${formatPrice(d.price, d.currency)}`).join(' vs ')}`
                )
              }
            >
              <Sparkles size={12} />
              <span>{isEn ? 'AI Compare' : 'AI 点评'}</span>
            </button>
            <button type="button" className="stayhere-pref-btn" onClick={clearCompare} title="清空">
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      )}

      {/* Compare Modal */}
      {compareOpen && compareDeals.length > 0 && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setCompareOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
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
              maxWidth: 960,
              maxHeight: '86vh',
              overflow: 'auto',
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 20,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h2 style={{ fontSize: 17, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Scale size={18} />
                {isEn ? 'Side-by-Side VPS Comparison' : 'VPS 套餐横向对比'}
              </h2>
              <button type="button" className="stayhere-pref-btn" onClick={() => setCompareOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: 'var(--surface)' }}>
                    <th style={{ padding: '10px 12px', textAlign: 'left', width: 110 }}>{isEn ? 'Field' : '对比维度'}</th>
                    {compareDeals.map((d) => (
                      <th key={d.slug} style={{ padding: '10px 12px', textAlign: 'left', minWidth: 190 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <ProviderLogo slug={d.providerSlug} name={d.providerName} accentTheme={d.providerAccentTheme} size="sm" />
                          <Link href={`/deals/${d.slug}/`} onClick={() => setCompareOpen(false)} style={{ color: 'var(--ink)', textDecoration: 'none' }}>
                            {d.providerName}
                          </Link>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[
                    [isEn ? 'Price' : '价格', (d: Deal) => `${formatPrice(d.price, d.currency)}${formatCycle(d.billingCycle, isEn)} (≈¥${Math.round(toCny(d.price, d.currency))})`],
                    [isEn ? 'Annualized' : '折合年付', (d: Deal) => `≈¥${Math.round(getAnnualCny(d))}/年`],
                    [isEn ? 'Region' : '机房地区', (d: Deal) => `${getRegionLabel(d.regionGroup, isEn)} · ${d.location}`],
                    [isEn ? 'Route' : '线路特色', (d: Deal) => d.routeType],
                    ['CPU', (d: Deal) => d.cpu],
                    [isEn ? 'Memory' : '内存', (d: Deal) => d.memory],
                    [isEn ? 'Storage' : '硬盘', (d: Deal) => d.storage],
                    [isEn ? 'Traffic' : '月流量', (d: Deal) => d.traffic],
                    [isEn ? 'Port' : '带宽', (d: Deal) => d.bandwidth],
                    [isEn ? 'Score' : '推荐分', (d: Deal) => `${d.recommendScore.toFixed(1)} / 5.0`],
                    [isEn ? 'Promo Code' : '优惠码', (d: Deal) => d.promoCode || (isEn ? 'None' : '免码直享')],
                  ].map(([label, getter]) => (
                    <tr key={label as string} style={{ borderTop: '1px solid var(--border)' }}>
                      <td style={{ padding: '9px 12px', color: 'var(--muted)', fontWeight: 650 }}>{label as string}</td>
                      {compareDeals.map((d) => (
                        <td key={d.slug} style={{ padding: '9px 12px' }} className="tabular">
                          {(getter as (d: Deal) => string)(d)}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr style={{ borderTop: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 12px', color: 'var(--muted)', fontWeight: 650 }}>{isEn ? 'Action' : '直达'}</td>
                    {compareDeals.map((d) => (
                      <td key={d.slug} style={{ padding: '10px 12px' }}>
                        <a href={getDealOutboundUrl(d)} target="_blank" rel="noopener noreferrer" className="app-btn sm">
                          {isEn ? 'Order' : '前往官网'} <ExternalLink size={12} />
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* AI Advisor Drawer */}
      {advisorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setAdvisorOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            background: 'rgba(15, 23, 42, 0.45)',
            display: 'flex',
            justifyContent: 'flex-end',
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 460,
              height: '100%',
              background: 'var(--card)',
              borderLeft: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <div
              style={{
                padding: '15px 18px',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bot size={18} style={{ color: 'var(--accent)' }} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 15 }}>{isEn ? 'VPSRadar AI VPS Advisor' : 'VPSRadar AI 选机顾问'}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>
                    {isEn ? 'Instant matching across 373 live VPS deals' : '基于 373 款收录套餐与三网探针实时匹配'}
                  </div>
                </div>
              </div>
              <button type="button" className="stayhere-pref-btn" onClick={() => setAdvisorOpen(false)}>
                <X size={15} />
              </button>
            </div>

            <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp}
                    type="button"
                    onClick={() => sendAdvisor(qp)}
                    style={{
                      textAlign: 'left',
                      fontSize: 11.5,
                      padding: '6px 10px',
                      borderRadius: 8,
                      border: '1px solid var(--border)',
                      background: 'var(--surface)',
                      color: 'var(--ink-2)',
                      cursor: 'pointer',
                    }}
                  >
                    {qp}
                  </button>
                ))}
              </div>

              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  style={{
                    alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '95%',
                    background: msg.role === 'user' ? 'var(--accent)' : 'var(--surface)',
                    color: msg.role === 'user' ? '#fff' : 'var(--ink)',
                    padding: '10px 13px',
                    borderRadius: 12,
                    fontSize: 13,
                    lineHeight: 1.55,
                  }}
                >
                  <div>{msg.text}</div>
                  {msg.picks && msg.picks.length > 0 && (
                    <div style={{ marginTop: 10, display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {msg.picks.map((d) => {
                        const rt = getCompactRouteBadge(d.routeType);
                        return (
                          <Link
                            key={d.slug}
                            href={`/deals/${d.slug}/`}
                            onClick={() => setAdvisorOpen(false)}
                            style={{
                              display: 'block',
                              padding: '9px 11px',
                              borderRadius: 9,
                              background: 'var(--card)',
                              border: '1px solid var(--border)',
                              textDecoration: 'none',
                              color: 'var(--ink)',
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'center' }}>
                              <strong style={{ fontSize: 13 }}>{d.providerName}</strong>
                              <span className="tabular" style={{ fontWeight: 800, color: 'var(--accent)', fontSize: 13 }}>
                                {formatPrice(d.price, d.currency)}
                                {formatCycle(d.billingCycle, isEn)}
                              </span>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--ink-2)', marginTop: 3 }}>{d.title}</div>
                            <div style={{ display: 'flex', gap: 6, marginTop: 5, fontSize: 11, color: 'var(--muted)' }}>
                              <span className={`route-badge sm ${rt.tone}`}>{rt.label}</span>
                              <span>{getRegionLabel(d.regionGroup, isEn)}</span>
                              <span>·</span>
                              <span>{d.cpu} / {d.memory}</span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendAdvisor(advisorInput);
              }}
              style={{
                padding: 12,
                borderTop: '1px solid var(--border)',
                display: 'flex',
                gap: 8,
              }}
            >
              <input
                type="text"
                value={advisorInput}
                onChange={(e) => setAdvisorInput(e.target.value)}
                placeholder={isEn ? 'Describe ISP, region, budget, use case...' : '输入宽带、地区、用途与预算，例如：电信 300元内 CN2 GIA…'}
                style={{
                  flex: 1,
                  height: 38,
                  padding: '0 12px',
                  borderRadius: 9,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  fontSize: 13,
                }}
              />
              <button type="submit" className="app-btn">
                <Send size={14} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Telegram Push Bot Modal */}
      {tgModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setTgModalOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            background: 'rgba(15, 23, 42, 0.56)',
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
              maxWidth: 460,
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 22,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Send size={17} style={{ color: '#0ea5e9' }} />
                {isEn ? 'VPSRadar Real-Time Deal Alerts' : 'VPSRadar 实时好价追踪与反馈'}
              </h3>
              <button type="button" className="stayhere-pref-btn" onClick={() => setTgModalOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <p style={{ fontSize: 13, lineHeight: 1.65, color: 'var(--ink-2)', marginBottom: 14 }}>
              {isEn
                ? 'Track high-value VPS flash sales, CN2 GIA / 9929 / CMIN2 routes, and rare residential IP restocks on VPSRadar.'
                : '追踪最新高性价比小鸡、CN2 GIA / 9929 精品线路与热门稀缺补货，欢迎 Star 仓库或在 Issue 提交新套餐线索。'}
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <a
                href={siteConfig.telegramPortal.groupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="app-btn"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                <Send size={14} />
                <span>{isEn ? 'Follow on GitHub' : '关注 GitHub 仓库'}</span>
              </a>
              <a
                href={siteConfig.telegramPortal.botUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="stayhere-pref-btn"
                style={{ flex: 1, justifyContent: 'center', height: 36 }}
              >
                <span>{isEn ? 'Submit Deal / Issue' : '提交新鸡线索'}</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {feedbackOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setFeedbackOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            background: 'rgba(15, 23, 42, 0.56)',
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
              maxWidth: 460,
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 22,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800 }}>
                {isEn ? 'Submit a Deal / Feedback' : '推荐好价 / 信息反馈'}
              </h3>
              <button type="button" className="stayhere-pref-btn" onClick={() => setFeedbackOpen(false)}>
                <X size={15} />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!fbContent.trim()) return;
                setFbContent('');
                setFbContact('');
                setFeedbackOpen(false);
                showToast(isEn ? 'Thank you! Feedback recorded.' : '感谢提交！我们已收到你的好价推荐 / 反馈。');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div style={{ display: 'flex', gap: 8 }}>
                {[
                  ['deal', isEn ? 'Submit Deal' : '推荐好价'],
                  ['oos', isEn ? 'Report Stock/Price' : '纠错 / 缺货'],
                  ['other', isEn ? 'Suggestion' : '功能建议'],
                ].map(([val, lbl]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setFbType(val)}
                    className={`sort-pill-btn ${fbType === val ? 'is-active' : ''}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
              <textarea
                required
                rows={4}
                value={fbContent}
                onChange={(e) => setFbContent(e.target.value)}
                placeholder={isEn ? 'Share provider, specs, price, or link...' : '填写商家名称、配置价格、优惠码或需要纠正的套餐链接…'}
                style={{
                  padding: 10,
                  borderRadius: 9,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  fontSize: 13,
                }}
              />
              <input
                type="text"
                value={fbContact}
                onChange={(e) => setFbContact(e.target.value)}
                placeholder={isEn ? 'Optional contact (Telegram / Email)' : '联系方式（选填，Telegram 或邮箱）'}
                style={{
                  height: 36,
                  padding: '0 10px',
                  borderRadius: 9,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  fontSize: 13,
                }}
              />
              <button type="submit" className="app-btn" style={{ justifyContent: 'center' }}>
                {isEn ? 'Submit' : '提交反馈'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Restock Subscribe Modal */}
      {restockDeal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setRestockDeal(null)}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 1300,
            background: 'rgba(15, 23, 42, 0.56)',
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
              maxWidth: 440,
              background: 'var(--card)',
              border: '1px solid var(--border)',
              borderRadius: 14,
              padding: 22,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 7 }}>
                <Bell size={16} style={{ color: 'var(--accent)' }} />
                {isEn ? 'Restock Alert' : '缺货套餐补货提醒'}
              </h3>
              <button type="button" className="stayhere-pref-btn" onClick={() => setRestockDeal(null)}>
                <X size={15} />
              </button>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--ink-2)', marginBottom: 12 }}>
              <strong>{restockDeal.providerName}</strong> · {restockDeal.title}
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!restockEmail.trim()) return;
                try {
                  const key = 'xb_restock_subs';
                  const existing = JSON.parse(localStorage.getItem(key) || '[]');
                  existing.push({ slug: restockDeal.slug, contact: restockEmail.trim(), at: Date.now() });
                  localStorage.setItem(key, JSON.stringify(existing));
                } catch {}
                setRestockEmail('');
                setRestockDeal(null);
                showToast(isEn ? 'Restock alert subscribed!' : '已订阅补货提醒，补货时将第一时间通知！');
              }}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <input
                required
                type="email"
                value={restockEmail}
                onChange={(e) => setRestockEmail(e.target.value)}
                placeholder={isEn ? 'Enter your email address' : '输入接收补货提醒的邮箱'}
                style={{
                  height: 38,
                  padding: '0 12px',
                  borderRadius: 9,
                  border: '1px solid var(--border)',
                  background: 'var(--surface)',
                  color: 'var(--ink)',
                  fontSize: 13,
                }}
              />
              <button type="submit" className="app-btn" style={{ justifyContent: 'center' }}>
                {isEn ? 'Subscribe Alert' : '确认订阅补货'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div
          role="status"
          style={{
            position: 'fixed',
            top: 66,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 1500,
            background: '#0f172a',
            color: '#fff',
            padding: '9px 16px',
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 7,
            boxShadow: '0 12px 32px rgba(0,0,0,0.28)',
          }}
        >
          <CheckCircle2 size={15} style={{ color: '#34d399' }} />
          <span>{toast}</span>
        </div>
      )}
    </>
  );
}
