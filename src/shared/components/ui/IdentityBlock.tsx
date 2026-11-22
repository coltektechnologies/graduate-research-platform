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
  /** Avatar only, for the collapsed sidebar. */
  compact?: boolean;
  className?: string;
}

/** Signed-in account summary shown at the bottom of the sidebar. */
export function IdentityBlock({
  name,
  roleLabel,
  context,
  avatarUrl,
  profileHref,
  settingsHref,
  compact = false,
  className,
}: IdentityBlockProps) {
  if (compact) {
    const summary = joinMeta(name, roleLabel, context);
    const avatar = <Avatar name={name} src={avatarUrl} size="md" />;
    return profileHref ? (
      <Link to={profileHref} title={summary} aria-label={summary} className={cn('flex justify-center rounded-md p-1.5 transition-colors hover:bg-sidebar-item-hover', className)}>
        {avatar}
      </Link>
    ) : (
      <div title={summary} className={cn('flex justify-center p-1.5', className)}>
        {avatar}
      </div>
    );
  }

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
          <p className="type-label">{name}</p>
          <p className="truncate type-caption text-sidebar-fg-muted">{joinMeta(roleLabel, context)}</p>
        </div>
      </div>
      {(profileHref || settingsHref) && (
        <div className="flex flex-col gap-1.5 type-caption">
          {profileHref && (
            <Link to={profileHref} className="w-fit type-label text-brand-teal hover:underline">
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
