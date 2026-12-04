/** `article:published_time` is the build date, as before. */
export const load = () => ({ date: new Date().toISOString().slice(0, 10) });
