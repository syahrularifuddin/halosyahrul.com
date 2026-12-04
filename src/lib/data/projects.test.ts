import { describe, expect, it } from 'vitest';

import { displayHost, filterProjects, homeOrder, PROJECTS, type Project } from './projects';

const ids = (list: Project[]) => list.map((p) => p.id);

describe('projects', () => {
  it('puts home projects first and keeps everything when none is flagged', () => {
    expect(ids(homeOrder(PROJECTS))[0]).toBe('halosyahrul');
    expect(homeOrder(PROJECTS)).toHaveLength(PROJECTS.length);
    const none = PROJECTS.map((p) => ({ ...p, home: false }));
    expect(ids(homeOrder(none))).toEqual(ids(PROJECTS));
    expect(homeOrder([])).toEqual([]);
  });

  it('filters by name and description, case-insensitively, per language', () => {
    expect(filterProjects(PROJECTS, '', 'en')).toBe(PROJECTS);
    expect(filterProjects(PROJECTS, '   ', 'en')).toBe(PROJECTS);
    expect(ids(filterProjects(PROJECTS, 'VIM', 'en'))).toEqual(['vim-game']);
    expect(ids(filterProjects(PROJECTS, 'inbox', 'en'))).toEqual(['expense-tracker']);
    expect(ids(filterProjects(PROJECTS, 'cors', 'en'))).toEqual(['ig-grabber']);
    expect(ids(filterProjects(PROJECTS, 'sambil bermain', 'id'))).toEqual(['vim-game']);
    expect(filterProjects(PROJECTS, 'sambil bermain', 'en')).toEqual([]);
  });

  it('strips the scheme for display', () => {
    expect(displayHost('https://note.halosyahrul.com')).toBe('note.halosyahrul.com');
    expect(displayHost('http://example.com/')).toBe('example.com');
  });
});
