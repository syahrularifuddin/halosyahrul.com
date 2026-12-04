/** Site-wide constants. An empty social handle hides that link. */
export const SITE_NAME = 'Syahrul Arifuddin';
export const SITE_DOMAIN = 'halosyahrul.com';
export const PRODUCTION_URL = 'https://halosyahrul.com';
export const BLOG_PAGINATION_LIMIT = 10;

export const AUTHOR_NAME = 'Syahrul Arifuddin';
export const AUTHOR_EMAIL = 'halosyahrul@gmail.com';
export const AUTHOR_GITHUB = 'syahrularifuddin';
export const AUTHOR_LINKEDIN = 'halosyahrul';
export const AUTHOR_TWITTER = '';
export const AUTHOR_THREADS = '';

export const SOCIAL_LINKS = [
  { name: 'GitHub', handle: AUTHOR_GITHUB, href: `https://github.com/${AUTHOR_GITHUB}` },
  { name: 'LinkedIn', handle: AUTHOR_LINKEDIN, href: `https://linkedin.com/in/${AUTHOR_LINKEDIN}` },
  { name: 'Twitter', handle: AUTHOR_TWITTER, href: `https://x.com/${AUTHOR_TWITTER}` },
  { name: 'Threads', handle: AUTHOR_THREADS, href: `https://threads.net/@${AUTHOR_THREADS}` }
].filter((link) => link.handle);
