/**
 * The homepage waits for blog posts and prices from other systems. Without a
 * recent copy (after a restart or a quiet period) a visitor would wait for them,
 * so the server opens its own homepage at startup and then once a minute.
 */
const warmEvery = 60_000;
const warmTimeout = 20_000;

export function register() {
  if (
    process.env.NEXT_RUNTIME !== "nodejs" ||
    process.env.NODE_ENV !== "production" ||
    process.env.NEXT_PHASE === "phase-production-build"
  )
    return;

  const warm = async () => {
    try {
      const response = await fetch(
        `http://127.0.0.1:${process.env.PORT || 3000}/`,
        {
          cache: "no-store",
          headers: { "user-agent": "interdata-warmup" },
          signal: AbortSignal.timeout(warmTimeout),
        },
      );
      // The prices are streamed last, so read the page to its end.
      await response.arrayBuffer();
    } catch {
      // Visitors are still served as before; the next round tries again.
    }
  };
  // The server only accepts requests once register() has returned.
  setTimeout(warm, 500).unref();
  setInterval(warm, warmEvery).unref();
}
