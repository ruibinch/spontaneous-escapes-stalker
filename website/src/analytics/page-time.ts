const idleLimit = 60_000;

// Accumulate visible time locally. An interaction after a long pause starts
// the clock again without counting the idle part of the gap.
export function measurePageTime(report: (seconds: number) => void) {
  let lastActivity: number | undefined;
  let elapsed = 0;

  function record() {
    const now = performance.now();
    if (lastActivity !== undefined)
      elapsed += Math.min(now - lastActivity, idleLimit);
    lastActivity = now;
  }

  function pause() {
    if (lastActivity === undefined) return;
    record();
    lastActivity = undefined;
    const seconds = Math.floor(elapsed / 1000);
    elapsed = 0;
    if (seconds) report(seconds);
  }

  function activity() {
    if (!document.hidden) record();
  }

  function visibilityChanged() {
    if (document.hidden) pause();
    else activity();
  }

  const events = ['pointerdown', 'keydown', 'scroll'];
  activity();
  for (const event of events)
    document.addEventListener(event, activity, {
      capture: true,
      passive: true,
    });
  document.addEventListener('visibilitychange', visibilityChanged);
  window.addEventListener('pagehide', pause);
  window.addEventListener('pageshow', activity);

  return () => {
    pause();
    for (const event of events)
      document.removeEventListener(event, activity, true);
    document.removeEventListener('visibilitychange', visibilityChanged);
    window.removeEventListener('pagehide', pause);
    window.removeEventListener('pageshow', activity);
  };
}
