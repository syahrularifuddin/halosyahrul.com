import { ArrowRight } from 'lucide-react';

import Emphasis from '@/packages/components/base/Displays/Emphasis';
import NextLink from '@/packages/components/base/Navigations/NextLink';
import { I18nLocales } from '@/packages/libs/I18n/interface';

import withHomeLocales from '../Home.locales';
import HeroTerminal from './HeroTerminal';

interface Props {
  lang: I18nLocales;
  /** From the Now page frontmatter, so updating Now updates the hero */
  currently?: string;
}

/** Marker swipe behind the accent words of the headline */
function MarkerSwipe() {
  return <span aria-hidden className="pointer-events-none absolute inset-x-[-0.1em] bottom-[0.06em] h-[0.46em] -rotate-1 rounded-[0.12em] bg-hero-mark" />;
}

/**
 * The hero is one deep-green panel: greeting, headline and calls to action on
 * the left; the terminal and what the Now page says on the right.
 */
function Hero({ lang, currently }: Props) {
  const content = withHomeLocales(lang);

  return (
    <section className="pb-16 pt-1 lg:pb-24">
      <div className="grid grid-cols-1 items-center gap-10 rounded-[32px] bg-hero px-6 py-9 text-hero-content sm:px-10 lg:grid-cols-[1.2fr_1fr] lg:gap-12 lg:rounded-[40px] lg:px-14 lg:py-14">
        <div>
          <span className="font-hand text-[24px] leading-none text-hero-note sm:text-[26px]">{content.greeting}</span>
          <h1 className="mb-5 mt-2 font-display text-[40px] font-extrabold leading-[1.04] tracking-[-0.03em] sm:text-6xl lg:text-[62px]">
            {content.headlineStart}
            <span className="relative inline-block whitespace-nowrap">
              <MarkerSwipe />
              <span className="relative">{content.headlineAccent}</span>
            </span>
          </h1>
          <p className="max-w-[520px] text-[17px] opacity-85 lg:text-lg [&_a]:text-hero-content [&_b]:text-hero-content">
            <Emphasis text={content.lead} />
          </p>
          <div className="mt-[30px] flex flex-wrap items-center gap-3">
            <NextLink
              withCurrentLocale
              href="/portfolio"
              className="rounded-2xl bg-hero-content px-[22px] py-3 text-[15px] font-semibold text-hero transition-transform duration-200 hover:-translate-y-0.5"
              data-umami-event="homepage_see-work"
            >
              {content.seeWork}
            </NextLink>
            <NextLink
              withCurrentLocale
              href="/blog"
              className="rounded-2xl border border-hero-content/40 px-[22px] py-3 text-[15px] font-semibold transition-colors duration-200 hover:bg-hero-content/10"
              data-umami-event="homepage_see-blog"
            >
              {content.readBlog}
            </NextLink>
            <span className="font-mono text-xs opacity-70">☕ {content.statusPlace} · UTC+7</span>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <HeroTerminal lang={lang} currently={currently} className="h-[210px] w-full rounded-3xl px-5 py-4 lg:h-[210px] lg:w-full" />
          {currently && (
            <NextLink
              withCurrentLocale
              href="/now"
              className="lift group flex items-center justify-between gap-4 rounded-3xl bg-card p-5 text-base-content shadow-soft"
              data-umami-event="homepage_currently"
            >
              <span className="min-w-0">
                <span className="flex items-center gap-2 text-sm font-semibold text-muted">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-teal shadow-[0_0_0_4px_var(--hs-teal-soft)]" />
                  {content.currentlyLabel}
                </span>
                <span className="mt-1.5 block font-display text-xl font-bold leading-tight tracking-[-0.02em]">{currently}</span>
              </span>
              <span className="sr-only">Now</span>
              <ArrowRight aria-hidden className="h-5 w-5 shrink-0 text-brand transition-transform duration-200 group-hover:translate-x-1" />
            </NextLink>
          )}
        </div>
      </div>
    </section>
  );
}

export default Hero;
