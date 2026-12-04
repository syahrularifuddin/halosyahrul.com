import { describe, expect, it } from 'vitest';

import { localizeHref } from './markdown';

describe('localizeHref', () => {
  it('prefixes site sections for id and leaves the rest alone', () => {
    expect(localizeHref('/blog', 'id')).toBe('/id/blog');
    expect(localizeHref('/now#x', 'id')).toBe('/id/now#x');
    expect(localizeHref('/', 'id')).toBe('/id');
    expect(localizeHref('/resume', 'id')).toBe('/resume');
    expect(localizeHref('/media/a.png', 'id')).toBe('/media/a.png');
    expect(localizeHref('//cdn.example', 'id')).toBe('//cdn.example');
  });

  it('does not prefix twice', () => {
    expect(localizeHref('/id/blog?q=a', 'id')).toBe('/id/blog?q=a');
  });
});
