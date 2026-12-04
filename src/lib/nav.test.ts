import { describe, expect, it } from 'vitest';

import { isActive } from './nav';

describe('isActive', () => {
  it('matches home only on the bare home', () => {
    expect(isActive('/', '/')).toBe(true);
    expect(isActive('/', '/id')).toBe(true);
    expect(isActive('/', '/en')).toBe(true);
    expect(isActive('/', '/blog')).toBe(false);
  });

  it('matches whole segments, so /blog/nowhere does not light up Now', () => {
    expect(isActive('/blog', '/id/blog/halo-dunia')).toBe(true);
    expect(isActive('/now', '/blog/nowhere')).toBe(false);
    expect(isActive('/now', '/now')).toBe(true);
    expect(isActive('/docs', '/docs/colors')).toBe(true);
  });
});
