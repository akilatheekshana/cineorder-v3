// Bound serialized request-target work before routing or rendering.
// These are application limits, not platform or browser limits.
export const REQUEST_TARGET_LIMITS = Object.freeze({path: 2048, query: 8192});
export function requestTargetWithinBudget(url) {
  return url.pathname.length <= REQUEST_TARGET_LIMITS.path &&
    url.search.length <= REQUEST_TARGET_LIMITS.query;
}
// URLSearchParams accepts invalid percent escapes and replaces malformed UTF-8.
// Validate the serialized request target before any parameter is interpreted.
// This is not a raw ingress check: the runtime may already have normalized the URL.
export function hasMalformedTargetEncoding(url) {
  try { decodeURIComponent(url.pathname); decodeURIComponent(url.search); return false; }
  catch { return true; }
}
// The preview only consumes scalar query values. Compare decoded keys, not raw encodings.
const scalarQueryKeys = new Set(['start','end','budget','breakMinutes','expand','host','role','record','credit','a','b','q','order','type','year','universe','genre','language','runtime','season','episode','page','mode','view','sort','name','status','precision','evidence','region','horizon']);
export function hasAmbiguousQuery(params) {
  const seen = new Set();
  for (const key of params.keys()) {
    if (!scalarQueryKeys.has(key)) continue;
    if (seen.has(key)) return true;
    seen.add(key);
  }
  return false;
}
