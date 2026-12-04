export function pageCount(total: number, perPage: number): number {
  return Math.ceil(total / perPage) || 1;
}

/**
 * Page numbers to show: a window of `size`, centred once `current >= size`,
 * clamped at the end. Same rule as the old Pagination component, fed the
 * clamped current page.
 */
export function pageWindow(current: number, totalPages: number, size = 5): number[] {
  const shown = Math.min(size, totalPages);
  const page = Math.min(Math.max(current, 1), totalPages);
  let min = 1;
  let max = shown;
  if (page >= shown) {
    const half = Math.floor(shown / 2);
    max = Math.min(page + half, totalPages);
    min = page + half > totalPages ? totalPages - shown + 1 : page - half;
  }
  const pages: number[] = [];
  for (let n = min; n <= max; n++) pages.push(n);
  return pages;
}

export function paginate<T>(items: T[], page: number, perPage: number): T[] {
  const start = (page - 1) * perPage;
  return items.slice(start, start + perPage);
}
