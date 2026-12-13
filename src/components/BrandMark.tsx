'use client';

import React, { useId } from 'react';
import { providerLogos, vpnLogos, withBasePath } from '@/lib/data';

export function BrandMark({ size = 28 }: { size?: number }) {
  const gradId = useId();
  return (
    <span className="xb-brand-mark" style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 36 36" fill="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--brand-bg-start, #1c6650)" />
            <stop offset="100%" stopColor="var(--brand-bg-end, #0f3d2f)" />
          </linearGradient>
        </defs>
        <rect width="36" height="36" rx="9" fill={`url(#${gradId})`} />
        <circle cx="18" cy="18" r="10.5" stroke="#a7f3d0" strokeOpacity="0.38" strokeWidth="1.6" />
        <circle cx="18" cy="18" r="6" stroke="#e2f8ef" strokeOpacity="0.7" strokeWidth="1.6" />
        <path
          d="M18 18L26.2 10.8"
          stroke="var(--brand-stroke, #f8fafc)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="18" cy="18" r="2.6" fill="var(--brand-stroke, #f8fafc)" />
        <circle cx="26.2" cy="10.8" r="2.3" fill="var(--brand-sun, #f3c16b)" />
      </svg>
    </span>
  );
}

export function ProviderLogo({
  slug,
  name,
  accentTheme = 'pine',
  size = 'md',
}: {
  slug: string;
  name: string;
  accentTheme?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg';
}) {
  const logo = providerLogos[slug];
  const px = size === 'xs' ? 20 : size === 'sm' ? 26 : size === 'lg' ? 44 : 36;
  const monogram = (name || slug || 'VP')
    .replace(/[^A-Za-z0-9\u4e00-\u9fff]/g, '')
    .slice(0, 2)
    .toUpperCase();

  if (logo?.url) {
    const styleCls = logo.style === 'cover' ? 'is-cover' : logo.style === 'circle' ? 'is-circle' : 'is-padded';
    return (
      <span className={`provider-logo-box size-${size} ${styleCls}`} aria-hidden="true">
        <img
          src={withBasePath(logo.url)}
          alt=""
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
        />
      </span>
    );
  }

  if (size === 'xs') {
    return (
      <span className={`side-prov-dot theme-${accentTheme || 'slate'}`} aria-hidden="true">
        {monogram}
      </span>
    );
  }

  return (
    <span
      className={`provider-logo-box size-${size} theme-${accentTheme || 'slate'}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 750,
        fontSize: size === 'lg' ? 15 : size === 'sm' ? 11 : 13,
        color: '#fff',
        background: 'var(--accent)',
      }}
      aria-hidden="true"
    >
      {monogram}
    </span>
  );
}

export function VpnLogo({
  slug,
  name,
  accentTheme = 'ocean',
  size = 'md',
}: {
  slug: string;
  name: string;
  accentTheme?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const logo = vpnLogos[slug];
  const px = size === 'sm' ? 26 : size === 'lg' ? 44 : 36;
  const monogram = (name || slug || 'VP').slice(0, 2).toUpperCase();

  if (logo?.url) {
    const styleCls = logo.style === 'cover' ? 'is-cover' : logo.style === 'circle' ? 'is-circle' : 'is-padded';
    return (
      <span className={`provider-logo-box size-${size} ${styleCls}`} aria-hidden="true">
        <img
          src={withBasePath(logo.url)}
          alt=""
          width={px}
          height={px}
          loading="lazy"
          decoding="async"
        />
      </span>
    );
  }

  return (
    <span
      className={`provider-logo-box size-${size} theme-${accentTheme || 'ocean'}`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 750,
        fontSize: 13,
        color: '#fff',
        background: 'var(--accent)',
      }}
      aria-hidden="true"
    >
      {monogram}
    </span>
  );
}
