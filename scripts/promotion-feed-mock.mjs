// Preloaded into `next start` by verify-promotions.mjs: only the Platinum
// price feed is redirected to the test's own server.
const realFetch = globalThis.fetch;
globalThis.fetch = (input, init) => {
  const url = String(input?.url ?? input);
  return url === "https://support.interdata.vn/packages.php?gid=109"
    ? realFetch(process.env.PROMOTION_FEED_URL, { signal: init?.signal })
    : realFetch(input, init);
};
