import { compareVersions } from '@/utils/compareVersions';

/**
 * Our backend builds sit after the upstream tag they start from: `v8.1.16-tokenmaxx.2` (a fork
 * release) or `v8.1.16-40-gabc1234` (git describe). Upstream's semver compare reads those suffixes
 * as prereleases, so the System page would offer `v8.1.16` as an update to a build of it. Strip
 * them from the running version so a build of the latest tag counts as current; anything else,
 * real release candidates included, keeps upstream's rules.
 */
const FORK_BUILD_SUFFIX = /^(v?\d+(?:\.\d+)*)-(?:tokenmaxx\.\d+|\d+-g[0-9a-f]{7,40})(?:\+.*)?$/i;

export const tmxCompareVersions = (latest?: string | null, current?: string | null) => {
  const build = current?.trim().match(FORK_BUILD_SUFFIX);
  return compareVersions(latest, build ? build[1] : current);
};
