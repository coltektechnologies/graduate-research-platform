import { Link } from 'react-router-dom';
import type { LogoContent, WebsiteLink } from '@/features/platform/website/types';
import { Container } from '../common/Container';
import { Logo } from './Logo';

export interface WebsiteFooterProps {
  logo: LogoContent;
  homePath: string;
  tagline: string;
  links: WebsiteLink[];
  legalLinks: WebsiteLink[];
  copyright: string;
}

const linkClasses = 'type-body text-on-dark/75 transition-colors hover:text-on-dark';

/** Navy website footer with the logo, page links and legal links. */
export function WebsiteFooter({ logo, homePath, tagline, links, legalLinks, copyright }: WebsiteFooterProps) {
  return (
    <footer className="mt-auto bg-footer">
      <Container className="flex flex-col gap-10 py-12 lg:flex-row lg:justify-between">
        <div className="flex max-w-sm flex-col gap-3">
          <Logo logo={logo} to={homePath} inverse />
          <p className="type-body text-on-dark/70">{tagline}</p>
        </div>

        <nav aria-label="Footer">
          <ul className="grid grid-cols-2 gap-x-10 gap-y-3 sm:flex sm:flex-wrap sm:gap-x-6">
            {links.map((link) => (
              <li key={link.to}>
                <Link to={link.to} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>

      <div className="border-t border-on-dark/10">
        <Container className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="type-caption text-on-dark/60">{copyright}</p>
          <ul className="flex gap-5">
            {legalLinks.map((link) => (
              <li key={link.label}>
                <Link to={link.to} className={linkClasses}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </footer>
  );
}
