/**
 * Theme: `system` (no cookie), `light` or `dark`. Same cookie as the old site
 * (`app_theme_state`, JSON-quoted value, one year) so returning visitors keep
 * their choice; `SameSite=Lax` added.
 */
export type ThemeChoice = 'system' | 'light' | 'dark';

const COOKIE = 'app_theme_state';

function readCookie(): ThemeChoice {
  const match = document.cookie.match(/(?:^|; )app_theme_state=([^;]*)/);
  const value = match ? decodeURIComponent(match[1]!).replace(/^"|"$/g, '') : '';
  return value === 'light' || value === 'dark' ? value : 'system';
}

class Theme {
  choice = $state<ThemeChoice>('system');
  systemDark = $state(false);
  effective = $derived<'light' | 'dark'>(this.choice === 'system' ? (this.systemDark ? 'dark' : 'light') : this.choice);

  init() {
    this.choice = readCookie();
    const media = matchMedia('(prefers-color-scheme: dark)');
    this.systemDark = media.matches;
    media.addEventListener('change', (event) => (this.systemDark = event.matches));
  }

  /** Flip between light and dark; never returns to system (as before). */
  toggle() {
    this.choice = this.effective === 'dark' ? 'light' : 'dark';
    document.cookie = `${COOKIE}=${encodeURIComponent(JSON.stringify(this.choice))}; path=/; max-age=31536000; SameSite=Lax`;
    document.documentElement.setAttribute('data-theme', `halo-${this.choice}`);
  }
}

export const theme = new Theme();
