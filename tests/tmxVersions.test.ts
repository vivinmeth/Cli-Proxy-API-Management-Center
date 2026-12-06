import { describe, expect, test } from 'bun:test';
import { tmxCompareVersions } from '../src/tmx/versions';

describe('System page update check for fork builds', () => {
  test('a build of the latest tag is current, not behind it', () => {
    expect(tmxCompareVersions('v8.1.16', 'v8.1.16-tokenmaxx.1')).toBe(0);
    expect(tmxCompareVersions('v8.1.16', 'v8.1.16-40-gabc1234')).toBe(0);
    expect(tmxCompareVersions('v8.1.16', 'v8.1.16-40-gabc1234+dirty')).toBe(0);
  });

  test('a newer upstream release is still offered', () => {
    expect(tmxCompareVersions('v8.1.17', 'v8.1.16-tokenmaxx.1')).toBe(1);
    expect(tmxCompareVersions('v8.1.16', 'v8.0.35-739-g8e0d4104')).toBe(1);
  });

  test('other versions keep upstream rules, release candidates included', () => {
    expect(tmxCompareVersions('v8.1.16', 'v8.1.16-rc.2')).toBe(1);
    expect(tmxCompareVersions('v8.1.16-rc.1', 'v8.1.15')).toBe(1);
    expect(tmxCompareVersions('v8.1.16', 'v8.1.16')).toBe(0);
    expect(tmxCompareVersions('v8.1.16', null)).toBeNull();
  });
});
