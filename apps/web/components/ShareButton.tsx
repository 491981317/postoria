'use client';

import { useState } from 'react';

import { Icon } from '@/lib/icons';

/** Uses the native share sheet when available (iPhone Safari), otherwise copies the link. */
export function ShareButton({ title, className }: { title: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // User cancelled; fall through to nothing.
        return;
      }
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button type="button" onClick={share} className={className}>
      <Icon name="share" size={18} />
      {copied ? 'Link Copied' : 'Share'}
    </button>
  );
}
