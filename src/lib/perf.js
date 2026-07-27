const PERF_ENABLED =
  process.env.NODE_ENV !== "production" && process.env.RECORDHUB_PERF !== "0";

export function startPerf(label, context = {}) {
  if (!PERF_ENABLED) {
    return () => {};
  }

  const startedAt = Date.now();

  return (extra = {}) => {
    const durationMs = Date.now() - startedAt;
    const payload = { ...context, ...extra };
    const hasPayload = Object.keys(payload).length > 0;

    if (hasPayload) {
      console.info(`[perf] ${label} ${durationMs}ms`, payload);
      return;
    }

    console.info(`[perf] ${label} ${durationMs}ms`);
  };
}
