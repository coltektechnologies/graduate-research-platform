import { Link } from 'react-router-dom';
import { cn } from '@/shared/utils/cn';
import { joinMeta } from '@/shared/utils/format';
import { Avatar } from './Avatar';

export interface IdentityBlockProps {
  name: string;
  /** User's role in the platform, e.g. "Student". */
  roleLabel: string;
  /** e.g. institution or programme short code — joined to the role with a middle dot. */
  context?: string;
  avatarUrl?: string | null;
  profileHref?: string;
  settingsHref?: string;
  className?: string;
}

/** Figma "Identity Block": sidebar account summary on the navy surface. */
export function IdentityBlock({
  name,
  roleLabel,
  context,
  avatarUrl,
  profileHref,
  settingsHref,
  className,
}: IdentityBlockProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-md border border-sidebar-border bg-sidebar-item p-3.5 text-sidebar-fg',
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Avatar name={name} src={avatarUrl} size="md" />
        <div className="flex min-w-0 flex-col">
          <p className="text-caption leading-snug font-semibold">{name}</p>
          <p className="truncate text-micro text-sidebar-fg-muted">{joinMeta(roleLabel, context)}</p>
        </div>
      </div>
      {(profileHref || settingsHref) && (
        <div className="flex flex-col gap-1.5 text-caption">
          {profileHref && (
            <Link to={profileHref} className="w-fit font-medium text-brand-teal hover:underline">
              View profile
            </Link>
          )}
          {settingsHref && (
            <Link to={settingsHref} className="w-fit text-sidebar-fg-muted hover:text-sidebar-fg">
              Account &amp; settings
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
