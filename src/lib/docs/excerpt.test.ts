import { describe, expect, it } from 'vitest';

import { excerpt } from './excerpt';

const SOURCE = `import x from 'x';

export function a() {
  if (x) {
    return 1;
  }
  return 2;
}

const b = {
    slug: one,
  };
`;

describe('excerpt', () => {
  it('returns a whole block up to the brace at the same indent', () => {
    expect(excerpt(SOURCE, 'function a')).toBe('export function a() {\n  if (x) {\n    return 1;\n  }\n  return 2;\n}');
  });

  it('returns a single line trimmed', () => {
    expect(excerpt(SOURCE, 'slug:')).toBe('slug: one,');
  });

  it('dedents a nested block', () => {
    expect(excerpt(SOURCE, 'if (x)')).toBe('if (x) {\n  return 1;\n}');
  });

  it('returns null when the marker or the closing brace is missing', () => {
    expect(excerpt(SOURCE, 'nope')).toBeNull();
    expect(excerpt('function f() {\n  open', 'function f')).toBeNull();
  });
});
