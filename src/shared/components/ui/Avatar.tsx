import { useState } from 'react';
import { cn } from '@/shared/utils/cn';
import { getInitials } from '@/shared/utils/format';
import { AVATAR_SIZES, type AvatarSize } from './variants';

export interface AvatarProps {
  /** Full name — used for initials and the accessible label. */
  name?: string;
  src?: string | null;
  size?: AvatarSize;
  /** `ring` adds a surface-coloured ring for avatars placed on dark/brand backgrounds. */
  ring?: boolean;
  className?: string;
}

/** Person placeholder (Figma: neutral head, teal shoulders) used when no name or image exists. */
function PersonGlyph() {
  return (
    <svg viewBox="0 0 40 40" className="size-full" aria-hidden="true">
      <circle cx="20" cy="15" r="6.5" fill="var(--rts-color-neutral)" />
      <path d="M8 34c0-6.6 5.4-11 12-11s12 4.4 12 11v6H8z" fill="var(--rts-brand-teal)" />
    </svg>
  );
}

/** Figma "Avatar": initials (soft blue) or person placeholder; image when available. */
export function Avatar({ name, src, size = 'md', ring = false, className }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const showImage = Boolean(src) && !failed;

  return (
    <span
      role="img"
      aria-label={name ?? 'User'}
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft font-medium text-primary select-none',
        ring && 'ring-2 ring-surface',
        AVATAR_SIZES[size],
        className,
      )}
    >
      {showImage ? (
        <img src={src ?? undefined} alt="" className="size-full object-cover" onError={() => setFailed(true)} />
      ) : name ? (
        getInitials(name)
      ) : (
        <PersonGlyph />
      )}
    </span>
  );
}
