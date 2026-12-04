<!-- Decorative: a browser window whose requests stay inside it. -->
<svg class="art" viewBox="0 0 400 280" aria-hidden="true" focusable="false">
  <rect class="sky" x="0" y="0" width="400" height="280" />
  <g transform="translate(60 40)">
    <rect class="window" x="0" y="0" width="280" height="200" rx="14" />
    <path class="bar" d="M14 0h252a14 14 0 0 1 14 14v18H0V14A14 14 0 0 1 14 0z" />
    <circle class="dot" cx="18" cy="16" r="4" />
    <circle class="dot" cx="32" cy="16" r="4" />
    <circle class="dot" cx="46" cy="16" r="4" />
    <rect class="line" x="24" y="56" width="110" height="10" rx="5" />
    <rect class="line soft" x="24" y="76" width="150" height="8" rx="4" />
    <rect class="line soft" x="24" y="92" width="130" height="8" rx="4" />
    <rect class="line soft" x="24" y="108" width="140" height="8" rx="4" />
    <path class="shield" d="M210 58l40 14v28c0 26-17 44-40 52-23-8-40-26-40-52V72z" />
    <path class="tick" d="M193 104l12 12 23-25" />
    <path class="arrow" d="M284 120h32" />
    <path class="cross" d="M320 110l16 20M336 110l-16 20" />
  </g>
</svg>

<style>
  .art {
    width: 100%;
    height: auto;
  }

  .sky {
    fill: var(--surface-blue);
  }

  .window {
    fill: var(--surface);
    stroke: var(--border);
  }

  .bar {
    fill: var(--surface-2);
  }

  .dot {
    fill: var(--border);
  }

  .line {
    fill: var(--text-3);
  }

  .line.soft {
    fill: var(--border);
  }

  .shield {
    fill: var(--primary-tint);
    stroke: var(--primary-accent);
    stroke-width: 3;
    stroke-linejoin: round;
  }

  .tick {
    fill: none;
    stroke: var(--primary-accent);
    stroke-width: 6;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  .arrow {
    fill: none;
    stroke: var(--text-3);
    stroke-width: 3;
    stroke-dasharray: 6 6;
  }

  .cross {
    fill: none;
    stroke: var(--accent);
    stroke-width: 5;
    stroke-linecap: round;
  }
</style>
