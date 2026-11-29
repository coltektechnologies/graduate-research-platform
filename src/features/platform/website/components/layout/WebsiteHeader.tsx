import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Icon } from '@/shared/components/icons';
import { buttonClasses } from '@/shared/components/ui';
import { cn } from '@/shared/utils/cn';
import type { LogoContent, WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Logo } from './Logo';

export interface WebsiteHeaderProps {
  logo: LogoContent;
  homePath: string;
  links: WebsiteLink[];
  signIn: WebsiteLink;
  primaryAction: WebsiteLink;
}

const linkClasses = ({ isActive }: { isActive: boolean }) =>
  cn(
    'relative py-2 type-body-medium transition-colors',
    'after:absolute after:inset-x-0 after:-bottom-0.5 after:h-0.5 after:origin-left after:rounded-pill after:bg-primary after:transition-transform after:duration-300',
    isActive ? 'text-primary after:scale-x-100' : 'text-fg-muted after:scale-x-0 hover:text-fg hover:after:scale-x-100',
  );

/** Sticky website header. Links collapse into a menu below 1024px. */
export function WebsiteHeader({ logo, homePath, links, signIn, primaryAction }: WebsiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => event.key === 'Escape' && setMenuOpen(false);
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 border-b bg-surface/90 backdrop-blur-md transition-shadow duration-300',
        scrolled || menuOpen ? 'border-border shadow-sm' : 'border-transparent',
      )}
    >
      <Container className="flex h-16 animate-fade-in items-center justify-between gap-6 sm:h-18">
        <Logo logo={logo} to={homePath} />

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-7">
            {links.map((link) => (
              <li key={link.to}>
                <NavLink to={link.to} end className={linkClasses}>
                  {link.label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <Link to={signIn.to} className={buttonClasses({ variant: 'secondary', size: 'sm', className: 'hidden sm:inline-flex' })}>
            {signIn.label}
          </Link>
          <Link to={primaryAction.to} className={buttonClasses({ variant: 'primary', size: 'sm', className: 'hidden sm:inline-flex' })}>
            {primaryAction.label}
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="website-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-sm text-fg transition-colors hover:bg-surface-muted lg:hidden"
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size="md" />
          </button>
        </div>
      </Container>

      {menuOpen && (
        <div id="website-menu" className="animate-slide-in border-t border-border bg-surface lg:hidden">
          <Container className="flex flex-col gap-1 py-4">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end
                onClick={closeMenu}
                className={({ isActive }) =>
                  cn(
                    'rounded-sm px-3 py-3 type-body-medium transition-colors',
                    isActive ? 'bg-primary-soft text-primary' : 'text-fg hover:bg-surface-muted',
                  )
                }
              >
                {link.label}
              </NavLink>
            ))}
            <div className="mt-3 grid gap-2 border-t border-border pt-4 sm:hidden">
              <Link to={signIn.to} onClick={closeMenu} className={buttonClasses({ variant: 'secondary', size: 'lg' })}>
                {signIn.label}
              </Link>
              <Link to={primaryAction.to} onClick={closeMenu} className={buttonClasses({ variant: 'primary', size: 'lg' })}>
                {primaryAction.label}
              </Link>
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
