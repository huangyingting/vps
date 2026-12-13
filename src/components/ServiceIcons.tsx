'use client';

import React from 'react';
import type { ServiceSupportItem, ServiceSupportValue } from '@/lib/types';

const SERVICES = [
  { key: 'claude', label: 'Claude', short: 'Cl', color: '#D97757' },
  { key: 'chatgpt', label: 'ChatGPT', short: 'GP', color: '#10A37F' },
  { key: 'gemini', label: 'Gemini', short: 'Gm', color: '#4285F4' },
  { key: 'grok', label: 'Grok', short: 'Gk', color: '#111827' },
  { key: 'youtube', label: 'YouTube', short: 'YT', color: '#FF0000' },
  { key: 'x', label: 'X', short: 'X', color: '#0f172a' },
  { key: 'netflix', label: 'Netflix', short: 'NF', color: '#E50914' },
  { key: 'tiktok', label: 'TikTok', short: 'TT', color: '#111827' },
];

function lookupService(support: ServiceSupportValue | undefined, key: string): ServiceSupportItem | string | undefined {
  if (!support) return undefined;
  if (Array.isArray(support)) {
    return support.find((item) => item && item.id === key);
  }
  return support[key];
}

function parseStatus(
  val: ServiceSupportItem | string | undefined,
  isEn: boolean
): { status: 'ok' | 'warn' | 'no'; note: string } {
  if (!val) return { status: 'warn', note: '' };
  if (typeof val === 'string') {
    if (val === 'ok' || val === 'yes' || val === 'supported') return { status: 'ok', note: '' };
    if (val === 'no' || val === 'blocked' || val === 'unsupported') return { status: 'no', note: '' };
    return { status: 'warn', note: '' };
  }
  const st =
    val.status === 'ok' || val.status === 'supported'
      ? 'ok'
      : val.status === 'no' || val.status === 'blocked' || val.status === 'unsupported'
        ? 'no'
        : 'warn';
  const note = (isEn ? val.reasonEn || val.reasonZh : val.reasonZh || val.reasonEn) || val.note || '';
  return { status: st, note };
}

function ServiceGlyph({ serviceKey, color }: { serviceKey: string; color: string }) {
  if (serviceKey === 'youtube') {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    );
  }
  if (serviceKey === 'x') {
    return (
      <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }
  if (serviceKey === 'tiktok') {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.16 8.16 0 0 0 4.76 1.52v-3.4a4.85 4.85 0 0 1-1-.3z" />
      </svg>
    );
  }
  if (serviceKey === 'netflix') {
    return (
      <span style={{ fontWeight: 900, fontSize: 11, color: '#E50914', lineHeight: 1 }} aria-hidden="true">
        N
      </span>
    );
  }
  if (serviceKey === 'gemini') {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" />
      </svg>
    );
  }
  if (serviceKey === 'claude') {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill={color} aria-hidden="true">
        <circle cx="12" cy="12" r="9" fillOpacity="0.18" />
        <path d="M12 5v14M5 12h14M7.2 7.2l9.6 9.6M16.8 7.2l-9.6 9.6" stroke={color} strokeWidth="2.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (serviceKey === 'chatgpt') {
    return (
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.1" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" />
        <path d="M12 4.5v15M5.5 8.2l13 7.6M18.5 8.2l-13 7.6" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <span style={{ fontWeight: 800, fontSize: 10.5, lineHeight: 1 }} aria-hidden="true">
      G
    </span>
  );
}

export function ServiceIcons({
  support,
  isEn = false,
  compact = false,
}: {
  support?: ServiceSupportValue;
  isEn?: boolean;
  compact?: boolean;
}) {
  if (!support || (Array.isArray(support) ? support.length === 0 : Object.keys(support).length === 0)) return null;

  return (
    <div
      className={`deal-svc-icons ${compact ? 'is-compact' : 'is-card'}`}
      aria-label={isEn ? 'AI & Streaming Support' : 'AI 与流媒体解锁参考'}
    >
      {!compact && <span className="deal-svc-card-label">{isEn ? 'Apps' : '适用'}</span>}
      {SERVICES.map((svc) => {
        const { status, note } = parseStatus(lookupService(support, svc.key), isEn);
        const statusText =
          status === 'ok'
            ? isEn
              ? 'Available'
              : '可用'
            : status === 'no'
              ? isEn
                ? 'Blocked'
                : '不可用'
              : isEn
                ? 'Risk / Unverified'
                : '有风险';
        const title = note ? `${svc.label} · ${statusText}：${note}` : `${svc.label} · ${statusText}`;
        return (
          <span
            key={svc.key}
            className={`deal-svc-icon-tile is-${status} ${compact ? 'is-sm' : 'is-md'}`}
            title={title}
          >
            <ServiceGlyph serviceKey={svc.key} color={svc.color} />
            <i className={`deal-svc-dot is-${status}`} aria-hidden="true" />
          </span>
        );
      })}
    </div>
  );
}
