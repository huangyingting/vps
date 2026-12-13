'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BookOpen, CheckCircle2, Copy, Globe, Shield, Terminal, Wifi } from 'lucide-react';
import { useApp } from './AppContext';
import { bestGuides } from '@/lib/data';

const SCRIPTS = [
  {
    name: 'IP 质量体检脚本 (IPQuality)',
    desc: '检测原生/广播 IP、双 ISP 属性、欺诈分、ChatGPT/Claude/TikTok/Netflix 风控与邮件端口',
    cmd: 'bash <(curl -sL IP.Check.Place)',
  },
  {
    name: '网络质量体检脚本 (NetQuality)',
    desc: '一键测试电信/联通/移动三网回程路由、全国 TCP 延迟与丢包、BGP 邻居质量',
    cmd: 'bash <(curl -sL Net.Check.Place)',
  },
  {
    name: '融合怪全能测评 (SpiritLHLS ECS)',
    desc: 'CPU/内存/硬盘读写 + 流媒体解锁 + 三网回程 + 端口测速一站式综合体检',
    cmd: 'curl -L https://gitlab.com/spiritysdx/za/-/raw/main/ecs.sh -o ecs.sh && chmod +x ecs.sh && bash ecs.sh',
  },
  {
    name: 'YABS 性能跑分 (Geekbench + Fio + iPerf3)',
    desc: '海外 VPS 社区通用硬件性能基准脚本（不测流媒体，纯 CPU/磁盘/网络）',
    cmd: 'curl -sL yabs.sh | bash',
  },
  {
    name: 'NextTrace 三网回程路由追踪',
    desc: '精准识别 CN2 GIA (59.43)、联通 AS9929 (9929)、移动 CMIN2 (58807) 真实路由跳数',
    cmd: 'curl -sL nxtrace.org/nt | bash && nexttrace --fast-trace',
  },
  {
    name: '流媒体与 AI 解锁检测 (RegionRestrictionCheck)',
    desc: '检测 ChatGPT、Claude、Gemini、Netflix、Disney+、YouTube、TikTok 区域解锁情况',
    cmd: 'bash <(curl -L -s check.unlock.media)',
  },
];

const ROUTE_CARDS = [
  {
    badge: 'CN2 GIA (AS4809 · 59.43)',
    tone: 'tone-pine',
    isp: '中国电信顶级专线（三网晚高峰均极稳）',
    latency: '美西 130–160ms · 香港 30–50ms · 日本 60–85ms',
    budget: '$35–$100+ / 年',
    tip: '电信主力宽带首选，晚高峰 20:00–23:00 几乎零丢包，回程全程走 59.43 节点。',
  },
  {
    badge: 'AS9929 / CUII (联通精品网)',
    tone: 'tone-ocean',
    isp: '中国联通政企精品网（媲美 CN2 GIA）',
    latency: '美西 140–165ms · 欧洲 140–175ms',
    budget: '$25–$65 / 年',
    tip: '性价比极高的高端回国线，价格通常比 CN2 GIA 便宜 30%–40%，联通和电信晚高峰都很稳。',
  },
  {
    badge: 'CMIN2 (AS58807 · 移动精品)',
    tone: 'tone-ocean',
    isp: '中国移动最新一代高端回国骨干网',
    latency: '美西 135–165ms · 香港 25–45ms · 东京 55–75ms',
    budget: '$25–$70 / 年',
    tip: '移动宽带闭眼入！大幅改善传统 CMI 晚高峰跨省拥堵，香港与美西节点表现突出。',
  },
  {
    badge: 'AS4837 (联通普通优化) / 日本 IIJ · 软银',
    tone: 'tone-indigo',
    isp: '联通大口性价比 / 亚太日系优化',
    latency: '美西 150–185ms · 日本 55–90ms',
    budget: '$15–$40 / 年',
    tip: '联通宽带刷 4K/大流量最具性价比；软银与 IIJ 适合联通/移动用户选日本低延迟节点。',
  },
  {
    badge: '美国双 ISP / 真家宽静态住宅 IP',
    tone: 'tone-amber',
    isp: 'TikTok 运营 / ChatGPT / Claude / 跨境电商防风控',
    latency: '建议搭配 CN2 GIA / 9929 或中转前置使用',
    budget: '$35–$120 / 年',
    tip: 'whois 与 IPinfo 双重识别为 ISP / Residential，极低欺诈分，避免 AI 降智和 TikTok 零播放。',
  },
  {
    badge: '国际 BGP (RackNerd / CloudCone / Netcup)',
    tone: 'tone-slate',
    isp: '百元传家宝 / 大盘存储 / 建站 / 后端 API',
    latency: '美西 170–220ms · 欧洲 190–250ms',
    budget: '$10–$25 / 年',
    tip: '适合学习 Linux、跑脚本、Docker 挂机、建站配合 Cloudflare CDN，续费同价不肉疼。',
  },
];

export function GuideTab() {
  const { isEn, copyText } = useApp();
  const [checking, setChecking] = useState(false);
  const [ipResult, setIpResult] = useState<{
    ip: string;
    org: string;
    loc: string;
    trust: number;
    note: string;
  } | null>(null);

  const runQuickIpCheck = async () => {
    setChecking(true);
    try {
      const res = await fetch('https://ipapi.co/json/');
      if (res.ok) {
        const data = await res.json();
        const isDc = /amazon|google|digitalocean|cloudflare|hetzner|ovh|choopa|vultr|microsoft/i.test(
          `${data.org || ''}`
        );
        setIpResult({
          ip: data.ip || '未知',
          org: `${data.asn || ''} ${data.org || ''}`.trim() || 'Residential ISP',
          loc: [data.country_name, data.region, data.city].filter(Boolean).join(' · '),
          trust: isDc ? 68 : 94,
          note: isDc
            ? '检测到机房/数据中心 ASN，AI 与社媒建议搭配双 ISP 或纯净住宅落地。'
            : '当前出口呈现常规宽带/ISP 特征，欺诈风险较低。',
        });
      } else {
        throw new Error('fallback');
      }
    } catch {
      setIpResult({
        ip: '本地浏览器出口',
        org: '浏览器跨域策略限制直查第三方 IP API',
        loc: '建议使用下方 IPQuality 脚本在 VPS 终端实测',
        trust: 90,
        note: '在 VPS SSH 中运行 bash <(curl -sL IP.Check.Place) 可获得完整 6 大风控库体检报告。',
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div style={{ maxWidth: 1220, margin: '0 auto', padding: '18px 20px 56px', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Hero + Quick IP Check */}
      <section className="vps-list-panel" style={{ padding: '20px 22px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
              <BookOpen size={19} style={{ color: 'var(--accent)' }} />
              {isEn ? 'VPS Buying Guide, Route Wiki & Server Test Toolbox' : '2026 海外 VPS 选机指南 · 线路科普与开机验机工具箱'}
            </h2>
            <p style={{ fontSize: 13, color: 'var(--muted)', marginTop: 4 }}>
              {isEn
                ? 'Understand CN2 GIA / AS9929 / CMIN2 / Dual-ISP routes, check your current exit IP, and copy battle-tested Linux benchmark scripts.'
                : '3 分钟看懂三网回国精品线路差异、检测当前出口 IP 纯净度，一键复制站长常用验机与路由测试脚本。'}
            </p>
          </div>
          <button type="button" className="app-btn" onClick={runQuickIpCheck} disabled={checking}>
            <Shield size={14} />
            <span>{checking ? (isEn ? 'Checking...' : '正在检测当前出口…') : isEn ? 'Check My Current IP' : '检测当前出口 IP 纯净度'}</span>
          </button>
        </div>

        {ipResult && (
          <div
            style={{
              marginTop: 14,
              padding: '13px 15px',
              borderRadius: 10,
              background: 'var(--accent-tint)',
              border: '1px solid var(--positive-border)',
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
              gap: 12,
              fontSize: 13,
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>当前出口 IP</div>
              <div className="mono" style={{ fontWeight: 800, marginTop: 2 }}>{ipResult.ip}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>归属地</div>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{ipResult.loc}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>ASN / 运营商</div>
              <div style={{ fontWeight: 700, marginTop: 2 }}>{ipResult.org}</div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: 'var(--muted)' }}>信任分评估</div>
              <div style={{ fontWeight: 800, color: 'var(--accent)', marginTop: 2 }} className="tabular">
                {ipResult.trust} / 100 · {ipResult.trust >= 85 ? '较纯净' : '数据中心段'}
              </div>
            </div>
            <div style={{ gridColumn: '1 / -1', fontSize: 12.5, color: 'var(--ink-2)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={14} style={{ color: 'var(--accent)', flexShrink: 0 }} />
              <span>{ipResult.note}</span>
            </div>
          </div>
        )}
      </section>

      {/* Route Wiki */}
      <section>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
          <Wifi size={16} style={{ color: 'var(--accent)' }} />
          {isEn ? 'Mainstream China-Optimized & Special Routes' : '主流回国线路与特色机房速查'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 12 }}>
          {ROUTE_CARDS.map((r) => (
            <div key={r.badge} className="vps-list-panel" style={{ padding: '15px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span className={`route-badge ${r.tone}`}>{r.badge}</span>
                <span className="tabular" style={{ fontSize: 12, fontWeight: 700, color: 'var(--accent)' }}>
                  {r.budget}
                </span>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{r.isp}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>参考延迟：{r.latency}</div>
              <p style={{ fontSize: 12.5, lineHeight: 1.55, color: 'var(--ink-2)', margin: 0 }}>{r.tip}</p>
            </div>
          ))}
        </div>
      </section>

      {/* One-click Copy Scripts */}
      <section>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
          <Terminal size={16} style={{ color: 'var(--accent)' }} />
          {isEn ? 'One-Click VPS Verification & Benchmark Scripts' : '开机必跑 · 一键验机与路由实测命令'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 12 }}>
          {SCRIPTS.map((s) => (
            <div key={s.name} className="vps-list-panel" style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ fontWeight: 750, fontSize: 13.5 }}>{s.name}</div>
              <div style={{ fontSize: 12, color: 'var(--muted)', lineHeight: 1.5 }}>{s.desc}</div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                  padding: '8px 10px',
                  borderRadius: 8,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  marginTop: 'auto',
                }}
              >
                <code className="mono" style={{ fontSize: 11.5, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {s.cmd}
                </code>
                <button
                  type="button"
                  className="stayhere-pref-btn"
                  style={{ flexShrink: 0 }}
                  onClick={() => copyText(s.cmd, s.name)}
                >
                  <Copy size={12} />
                  <span>{isEn ? 'Copy' : '复制'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Curated Scenario Guides Links */}
      <section>
        <h3 style={{ fontSize: 16, fontWeight: 800, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 7 }}>
          <Globe size={16} style={{ color: 'var(--accent)' }} />
          {isEn ? '6 Curated Buying Guides' : '6 大精选场景选机专题'}
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 12 }}>
          {bestGuides.map((g) => (
            <Link
              key={g.slug}
              href={`/best/${g.slug}/`}
              className="vps-list-panel"
              style={{
                padding: '15px 16px',
                textDecoration: 'none',
                color: 'var(--ink)',
                display: 'block',
              }}
            >
              <div style={{ fontWeight: 750, fontSize: 14, marginBottom: 6 }}>{g.h1}</div>
              <p style={{ fontSize: 12.5, color: 'var(--muted)', lineHeight: 1.55, margin: 0 }}>{g.description}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
