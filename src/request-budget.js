// Bound serialized request-target work before routing or rendering.
// These are application limits, not platform or browser limits.
export const REQUEST_TARGET_LIMITS = Object.freeze({path: 2048, query: 8192});
export function requestTargetWithinBudget(url) {
  return url.pathname.length <= REQUEST_TARGET_LIMITS.path &&
    url.search.length <= REQUEST_TARGET_LIMITS.query;
}
