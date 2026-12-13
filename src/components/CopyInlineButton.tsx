'use client';

import React from 'react';
import { Copy } from 'lucide-react';
import { useApp } from './AppContext';

export function CopyInlineButton({
  text,
  label,
  className = 'stayhere-pref-btn',
  children,
}: {
  text: string;
  label?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const { copyText } = useApp();
  return (
    <button
      type="button"
      className={className}
      onClick={() => copyText(text, label)}
      title={`点击复制: ${text}`}
    >
      {children || (
        <>
          <Copy size={12} />
          <span>复制</span>
        </>
      )}
    </button>
  );
}
