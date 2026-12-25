// Website feature: the shared frame of the public pages, and its types.
// Page sections are imported from './home' and './pages', so the animation
// library they use loads with those pages and not with every page.

// Layout
export { Logo } from './components/layout/Logo';
export { WebsiteFooter, type WebsiteFooterProps } from './components/layout/WebsiteFooter';
export { WebsiteHeader, type WebsiteHeaderProps } from './components/layout/WebsiteHeader';
export { Container } from './components/common/Container';
export { type ContactFormContent } from './components/about/ContactForm';

export type * from './types';
