/**
 * Zoom (1..max) and drag-to-pan on an element, with pointer events so mouse
 * and touch share one path. `gestures` adds pinch and double tap (fullscreen
 * viewer); without it, panning starts only once zoomed so the page still scrolls.
 */
export function panZoom(el: HTMLElement, max: number, onChange?: (scale: number) => void, gestures = false) {
  let scale = 1;
  let x = 0;
  let y = 0;
  let last = { x: 0, y: 0 };
  let spread = 0;
  let lastTap = 0;
  const points = new Map<number, { x: number; y: number }>();

  const apply = () => {
    el.style.transform = scale === 1 ? '' : `translate(${x}px, ${y}px) scale(${scale})`;
    el.style.transition = points.size ? 'none' : '';
    el.style.cursor = scale > 1 ? (points.size ? 'grabbing' : 'grab') : '';
    if (!gestures) el.style.touchAction = scale > 1 ? 'none' : '';
    onChange?.(scale);
  };

  const setScale = (next: number) => {
    scale = Math.min(max, Math.max(1, next));
    if (scale === 1) x = y = 0;
    apply();
  };

  const distance = () => {
    const [a, b] = [...points.values()];
    return Math.hypot(a!.x - b!.x, a!.y - b!.y);
  };

  el.addEventListener('pointerdown', (event) => {
    if (gestures && event.pointerType === 'touch' && !points.size) {
      if (event.timeStamp - lastTap < 300) {
        setScale(scale > 1 ? 1 : 2);
        lastTap = 0;
      } else lastTap = event.timeStamp;
    }
    if (scale === 1 && !gestures) return;
    event.preventDefault();
    el.setPointerCapture(event.pointerId);
    points.set(event.pointerId, { x: event.clientX, y: event.clientY });
    last = { x: event.clientX, y: event.clientY };
    if (points.size === 2) spread = distance();
    apply();
  });

  el.addEventListener('pointermove', (event) => {
    const point = points.get(event.pointerId);
    if (!point) return;
    point.x = event.clientX;
    point.y = event.clientY;
    if (points.size === 2) {
      const next = distance();
      setScale((scale * next) / spread);
      spread = next;
    } else if (scale > 1) {
      x += event.clientX - last.x;
      y += event.clientY - last.y;
      last = { x: event.clientX, y: event.clientY };
      apply();
    }
  });

  const end = (event: PointerEvent) => {
    points.delete(event.pointerId);
    const rest = [...points.values()][0];
    if (rest) last = { ...rest };
    apply();
  };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);

  return { zoom: (step: number) => setScale(scale + step) };
}
