import { afterAll, describe, expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { parse as parseYaml } from 'yaml';
import i18n from '../src/i18n/index';
import { parseRoutingStrategy } from '../src/hooks/useVisualConfig';
import {
  buildRoutingBoard,
  buildRoutingConfigPatch,
  normalizeRoutingStrategy,
  readRoutingSettings,
} from '../src/services/api/routing';
import { buildRoutingPlan, draftFromBoard, resolveRoute } from '../src/features/routing/logic';
import { PolicyPanel } from '../src/features/routing/components/PolicyPanel';
import type { AuthFileItem } from '../src/types/authFile';
import { runVisualConfig } from './helpers/visualConfig';

// Behavioural coverage for the fork's reset-soonest strategy in both editors that write
// `routing.strategy`: the Config Panel (visual config) and the routing board.

const RAW = {
  routing: { strategy: 'reset-soonest', 'session-affinity': false },
  'api-keys': {
    codex: [
      {
        name: 'pool',
        priority: 10,
        keys: [{ 'api-key': 'sk-codex-aaaa' }, { 'api-key': 'sk-codex-bbbb' }],
      },
    ],
  },
};
const FILES: AuthFileItem[] = [
  { name: 'a.json', type: 'codex', email: 'a@example.com', priority: 10 },
  { name: 'b.json', type: 'codex', email: 'b@example.com', priority: 10 },
];

const initialLanguage = i18n.language;
afterAll(async () => {
  await i18n.changeLanguage(initialLanguage);
});

describe('reset-soonest in the visual config', () => {
  test('parses every spelling the backend accepts', () => {
    expect(parseRoutingStrategy('reset-soonest')).toBe('reset-soonest');
    expect(parseRoutingStrategy('ResetSoonest')).toBe('reset-soonest');
    expect(parseRoutingStrategy(' reset-soonest ')).toBe('reset-soonest');
  });

  test('writes reset-soonest without coercing it to round-robin', () => {
    const yaml = 'routing:\n  strategy: fill-first\n';
    const config = runVisualConfig(yaml, [{ routingStrategy: 'reset-soonest' }]);
    expect(parseYaml(config.applyVisualChangesToYaml(yaml))).toEqual({
      routing: { strategy: 'reset-soonest' },
    });
  });

  test('loading reset-soonest and saving untouched keeps it', () => {
    const yaml = 'routing:\n  strategy: reset-soonest\n';
    const config = runVisualConfig(yaml);
    expect(config.visualValues.routingStrategy).toBe('reset-soonest');
    expect(config.visualDirty).toBe(false);
    expect(parseYaml(config.applyVisualChangesToYaml(yaml))).toEqual({
      routing: { strategy: 'reset-soonest' },
    });
  });
});

describe('reset-soonest on the routing board', () => {
  test('reads the strategy as itself, never as round-robin', () => {
    for (const raw of ['reset-soonest', 'Reset_Soonest', 'resetsoonest']) {
      expect(normalizeRoutingStrategy(raw)).toBe('reset-soonest');
    }
    expect(readRoutingSettings(RAW).strategy).toBe('reset-soonest');
  });

  test('loading and saving other edits never writes the strategy', () => {
    const board = buildRoutingBoard(RAW, FILES);
    const draft = draftFromBoard(board);
    expect(draft.settings.strategy).toBe('reset-soonest');
    expect(buildRoutingPlan(board, draft).changes).toEqual([]);

    draft.settings = { ...draft.settings, sessionAffinity: true };
    const plan = buildRoutingPlan(board, draft);
    expect(plan.settings).toEqual({ sessionAffinity: true });
    const patch = buildRoutingConfigPatch(RAW, board, plan) as Record<string, unknown>;
    expect(patch.routing).toEqual({ 'session-affinity': true });
  });

  test('choosing reset-soonest on the board writes it as itself', () => {
    const raw = { ...RAW, routing: { strategy: 'round-robin' } };
    const board = buildRoutingBoard(raw, FILES);
    const draft = draftFromBoard(board);
    draft.settings = { ...draft.settings, strategy: 'reset-soonest' };
    const patch = buildRoutingConfigPatch(raw, board, buildRoutingPlan(board, draft)) as Record<
      string,
      unknown
    >;
    expect(patch.routing).toEqual({ strategy: 'reset-soonest' });
  });

  test('the preview shows the serving tier without a fake equal split', () => {
    const board = buildRoutingBoard(RAW, FILES);
    const draft = draftFromBoard(board);
    const preview = resolveRoute(board, draft, { channels: {}, credentials: {} }, null, 0);
    expect(preview.hasActive).toBe(true);
    const serving = preview.tiers.flatMap((tier) =>
      tier.members.filter((member) => member.state === 'serving')
    );
    expect(serving.length).toBeGreaterThan(1);
    expect(serving.every((member) => member.share === null)).toBe(true);

    // Round-robin over the same tier does show shares, so the null above is the strategy's doing.
    draft.settings = { ...draft.settings, strategy: 'round-robin' };
    const roundRobin = resolveRoute(board, draft, { channels: {}, credentials: {} }, null, 0);
    expect(
      roundRobin.tiers.flatMap((tier) => tier.members).some((member) => member.share !== null)
    ).toBe(true);
  });

  test('the policy panel selects reset-soonest and says honestly what it does', async () => {
    await i18n.changeLanguage('en');
    const html = renderToStaticMarkup(
      createElement(PolicyPanel, {
        settings: {
          strategy: 'reset-soonest',
          sessionAffinity: false,
          requestRetry: 0,
          maxRetryCredentials: 0,
        },
        onChange: () => {},
      })
    );
    expect(html).toMatch(/role="radio" aria-checked="true" tabindex="0"[^>]*>.*Reset soonest/);
    expect(html).not.toMatch(
      /role="radio" aria-checked="true"[^>]*>(?:(?!<\/button>).)*Round-robin/
    );
    expect(html).toContain('data-tmx-reset-soonest-note=""');
    expect(html).toContain(Bun.escapeHTML(i18n.t('routing.strategy_reset_soonest_preview')));

    const other = renderToStaticMarkup(
      createElement(PolicyPanel, {
        settings: {
          strategy: 'round-robin',
          sessionAffinity: false,
          requestRetry: 0,
          maxRetryCredentials: 0,
        },
        onChange: () => {},
      })
    );
    expect(other).not.toContain('data-tmx-reset-soonest-note');
  });
});
