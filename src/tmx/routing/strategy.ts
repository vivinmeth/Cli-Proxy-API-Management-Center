/**
 * TokenMAXX's `reset-soonest` routing strategy (backend: `selector_reset_soonest*.go`): inside a
 * priority tier, the credential whose weekly quota resets soonest serves first. Upstream knows
 * only round-robin, weighted round-robin and fill-first; these helpers let its parsers and the
 * routing board keep our value as itself instead of reading it as round-robin.
 */

export const RESET_SOONEST = 'reset-soonest' as const;

const RESET_SOONEST_ALIASES = new Set(['reset-soonest', 'resetsoonest']);

/** True for every spelling the backend accepts, after lower-casing and trimming. */
export const isResetSoonest = (normalized: string): boolean =>
  RESET_SOONEST_ALIASES.has(normalized);
