'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, Eye, Flame, MessageSquarePlus, Send, Users } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { useApp } from './AppContext';
import { formatCompactNumber, siteConfig } from '@/lib/data';

export function SiteFooter() {
  const { isEn, setFeedbackOpen, setTgModalOpen } = useApp();
  const { settings, siteStats } = siteConfig;

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="footer-brand-col">
          <span className="brand-link">
            <BrandMark size={22} />
            <span className="brand-wordmark" style={{ fontSize: '14.5px' }}>
              <span>
                <b>X</b>Buding
              </span>
            </span>
          </span>
          <span className="site-footer-copy">
            {isEn
              ? 'Some links contain affiliate (AFF) referrals at no extra cost to you. Thank you for supporting us.'
              : settings.affDisclosure}
          </span>
        </div>

        <div className="site-footer-links">
          <div className="site-footer-stats tabular" aria-label={isEn ? 'Site stats' : '站点运行与访问统计'}>
            <span className="site-footer-stat">
              <Calendar size={12} />
              <span className="hide-sm">{isEn ? 'Live' : '上线'}</span>
              <strong>{siteStats.daysOnline}</strong>
              <span>{isEn ? 'd' : '天'}</span>
            </span>
            <span className="site-footer-dot" aria-hidden="true">
              ·
            </span>
            <span className="site-footer-stat" title={`PV: ${siteStats.totalVisits.toLocaleString()}`}>
              <Eye size={12} />
              <span className="hide-sm">{isEn ? 'Views' : '总浏览'}</span>
              <span className="show-sm-inline">{isEn ? 'PV' : '浏览'}</span>
              <strong>{formatCompactNumber(siteStats.totalVisits)}</strong>
            </span>
            <span className="site-footer-dot" aria-hidden="true">
              ·
            </span>
            <span className="site-footer-stat" title={`UV: ${siteStats.totalUniqueVisitors.toLocaleString()}`}>
              <Users size={12} />
              <span>{isEn ? 'Visitors' : '访客'}</span>
              <strong>{formatCompactNumber(siteStats.totalUniqueVisitors)}</strong>
            </span>
            <span className="site-footer-dot" aria-hidden="true">
              ·
            </span>
            <span className="site-footer-stat" title={`Today: ${siteStats.todayVisits.toLocaleString()}`}>
              <Flame size={12} />
              <span>{isEn ? 'Today' : '今日'}</span>
              <strong>{formatCompactNumber(siteStats.todayVisits)}</strong>
            </span>
          </div>

          <span className="site-footer-sep" aria-hidden="true" />

          <div className="site-footer-contacts" aria-label={isEn ? 'Links & Contact' : '站长联系方式'}>
            <Link className="footer-social-pill hide-sm" href="/rankings/" title="2026 海外 VPS 厂家与套餐实测排行榜">
              <span>{isEn ? 'Rankings' : '排行榜'}</span>
            </Link>
            <Link className="footer-social-pill hide-sm" href="/best/" title="2026 海外 VPS 场景选机与避坑对比专题">
              <span>{isEn ? 'Guides' : '选机专题'}</span>
            </Link>
            <Link className="footer-social-pill hide-sm" href="/benchmarks/" title="热门 VPS 独立探针网络实测榜">
              <span>{isEn ? 'Probes' : '探针实测'}</span>
            </Link>
            <button
              type="button"
              className="footer-social-pill"
              onClick={() => setFeedbackOpen(true)}
              title={isEn ? 'Submit Deal / Feedback' : '推荐好价 / 问题反馈'}
            >
              <MessageSquarePlus size={12.5} />
              <span className="hide-sm">{isEn ? 'Submit / Feedback' : '推荐 / 反馈'}</span>
              <span className="show-sm-inline">{isEn ? 'Feedback' : '反馈'}</span>
            </button>
            <button
              type="button"
              className="footer-social-pill is-tg"
              onClick={() => setTgModalOpen(true)}
              title="电报机器人实时捕捉最新小鸡与补货推送"
            >
              <Send size={12} />
              <span className="hide-sm">{isEn ? 'TG Alerts' : '新鸡实时推送'}</span>
              <span className="show-sm-inline">{isEn ? 'TG' : '推送群'}</span>
            </button>
            <a
              href="https://t.me/lengziyu"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-pill is-tg"
              title="电报联系：@lengziyu"
            >
              <span className="mono">@lengziyu</span>
            </a>
            <a
              href="https://x.com/lengs4189"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-social-pill is-x"
              title="X 账号：@lengs4189"
            >
              <span className="mono">@lengs4189</span>
            </a>
          </div>

          <span className="site-footer-copy tabular" style={{ userSelect: 'none', cursor: 'default' }}>
            © 2026 XBuding
          </span>
        </div>
      </div>
    </footer>
  );
}
