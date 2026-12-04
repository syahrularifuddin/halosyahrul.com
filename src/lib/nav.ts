import type { IconName } from '#lib/icons.ts';
import { stripLang } from '#lib/i18n.ts';

export interface NavItem {
  label: string;
  href: string;
  icon: IconName;
}

/** Site sections; labels are English in both languages (as before). Hrefs are language-neutral. */
export const SECTIONS: NavItem[] = [
  { label: 'Home', href: '/', icon: 'house' },
  { label: 'Portfolio', href: '/portfolio', icon: 'briefcase' },
  { label: 'Blog', href: '/blog', icon: 'pen-tool' },
  { label: 'Now', href: '/now', icon: 'clock' },
  { label: 'About', href: '/about', icon: 'user' },
  { label: 'Docs', href: '/docs', icon: 'book-open' }
];

/** Home is active only on the bare home; others when the first segment matches. */
export function isActive(href: string, pathname: string): boolean {
  const path = stripLang(pathname);
  if (href === '/') return path === '/';
  return path === href || path.startsWith(href + '/');
}
